export function notFound(req, res) {
  res.status(404).json({ message: 'Маршрут не знайдено.' });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const status = err.status || 500;
  return res.status(status).json({
    message: err.message || 'Внутрішня помилка сервера.'
  });
}

export function createHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}
