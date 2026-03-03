const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
    action:       { type: String, required: true },
    entity:       { type: String, required: true },
    entity_id:    { type: Number, required: true },
    deleted_data: { type: Object },
    deleted_at:   { type: Date, default: Date.now },
    performed_by: { type: String, default: 'system' }
});

module.exports = mongoose.model('AuditLog', auditLogSchema);