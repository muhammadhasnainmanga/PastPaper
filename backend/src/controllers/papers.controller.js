const { pipeline } = require('node:stream/promises');
const { ZipFile } = require('yazl');
const HttpError = require('../utils/HttpError.js');
const { downloadName } = require('../utils/paperName.js');
const { parseListQuery, parseId, parseIds } = require('../validators/papers.validator.js');
const repo = require('../repositories/papers.repository.js');
const service = require('../services/papers.service.js');
const { getFileStream, getSignedFileUrl } = require('../services/storage.js');

async function list(req, res, next) {
  try {
    const filters = parseListQuery(req.query);
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=86400');
    res.json(await service.listPapers(filters));
  } catch (err) {
    next(err);
  }
}

// disposition: 'inline' shows the PDF in the browser, 'attachment' saves it
async function sendFile(req, res, next, disposition) {
  try {
    const paper = await repo.findFileById(parseId(req.params.id));
    if (!paper) throw new HttpError(404, 'Paper not found');
    const url = await getSignedFileUrl(paper.storage_key, { disposition, filename: downloadName(paper) });
    res.setHeader('Cache-Control', 'no-store');
    res.redirect(302, url);
  } catch (err) {
    next(err);
  }
}

const open = (req, res, next) => sendFile(req, res, next, 'inline');
const download = (req, res, next) => sendFile(req, res, next, 'attachment');

// several papers as one ZIP
async function zip(req, res, next) {
  try {
    const papers = await repo.findFilesByIds(parseIds(req.query.ids));
    if (!papers.length) throw new HttpError(404, 'No papers found');

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="PastPaper-papers.zip"');

    const archive = new ZipFile();
    const activeStreams = new Set();
    const onClose = () => {
      if (res.writableFinished) return;
      for (const stream of activeStreams) stream.destroy();
      archive.outputStream.destroy();
    };
    res.once('close', onClose);
    archive.once('error', (err) => archive.outputStream.destroy(err));

    // Lazy readers open each storage stream only when the ZIP reaches that entry.
    for (const p of papers) {
      archive.addReadStreamLazy(downloadName(p), { compress: false }, (callback) => {
        getFileStream(p.storage_key)
          .then(({ stream }) => {
            if (res.destroyed) { stream.destroy(); return callback(new Error('Client disconnected')); }
            activeStreams.add(stream);
            stream.once('close', () => activeStreams.delete(stream));
            callback(null, stream);
          })
          .catch(callback);
      });
    }
    archive.end();
    await pipeline(archive.outputStream, res);
    res.removeListener('close', onClose);
  } catch (err) {
    if (err.code === 'ERR_STREAM_PREMATURE_CLOSE' || res.destroyed) return;
    if (res.headersSent) return res.destroy(err);
    res.removeHeader('Content-Disposition');
    next(err);
  }
}

module.exports = { list, open, download, zip };
