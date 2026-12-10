const DEFAULT_LIMIT = 10
const MAX_LIMIT = 50

function getPagination(query = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1)
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number.parseInt(query.limit, 10) || DEFAULT_LIMIT))
  return {page, limit, skip: (page - 1) * limit}
}

function makePagination(page, limit, total) {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  }
}

module.exports = {getPagination, makePagination, DEFAULT_LIMIT, MAX_LIMIT}
