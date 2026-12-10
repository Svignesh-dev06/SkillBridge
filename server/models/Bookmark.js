const mongoose = require('mongoose')

const itemModels = {
  career: 'CareerPath',
  course: 'Course',
  project: 'Project',
}

const bookmarkSchema = new mongoose.Schema({
  user: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
  itemType: {type: String, enum: Object.keys(itemModels), required: true},
  itemModel: {type: String, enum: Object.values(itemModels), required: true},
  item: {type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'itemModel'},
}, {timestamps: true})

bookmarkSchema.pre('validate', function setItemModel() {
  if (this.itemType) this.itemModel = itemModels[this.itemType]
})

bookmarkSchema.index({user: 1, itemType: 1, item: 1}, {unique: true})
bookmarkSchema.index({user: 1, createdAt: -1})

module.exports = mongoose.models.Bookmark || mongoose.model('Bookmark', bookmarkSchema)
