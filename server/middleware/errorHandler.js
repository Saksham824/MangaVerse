export function errorHandler(err, req, res, next) {
  console.error(err.message)
  res.status(502).json({ error: 'Could not reach the manga database' })
}
