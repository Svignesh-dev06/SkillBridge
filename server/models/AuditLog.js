const mongoose = require('mongoose')

const auditLogSchema = new mongoose.Schema({
  actor: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true},
  action: {type: String, required: true, trim: true, maxlength: 120},
  resourceType: {type: String, required: true, trim: true, maxlength: 80},
  resourceId: {type: mongoose.Schema.Types.ObjectId, default: null},
  details: {type: mongoose.Schema.Types.Mixed, default: () => ({})},
  ipAddress: {type: String, trim: true, maxlength: 64},
}, {timestamps: true})

auditLogSchema.index({createdAt: -1})
auditLogSchema.index({resourceType: 1, resourceId: 1, createdAt: -1})

module.exports = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema)
