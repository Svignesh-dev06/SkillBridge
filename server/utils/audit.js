const AuditLog = require('../models/AuditLog')

function writeAuditLog(req, {action, resourceType, resourceId = null, details = {}}) {
  return AuditLog.create({
    actor: req.user.id,
    action,
    resourceType,
    resourceId,
    details,
    ipAddress: req.ip,
  })
}

module.exports = writeAuditLog
