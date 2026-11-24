const mongoose = require("mongoose");

const calendarioSchema = new mongoose.Schema({
  descripcion: { type: String, required: true, trim: true,},
  fecha: { type: Date, required: true, trim: true, }
},
{
  timestamps: true,
});
  
module.exports = mongoose.model("Calendario", calendarioSchema);