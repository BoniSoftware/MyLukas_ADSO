const express = require("express");
const router = express.Router();
const Calendario = require("../models/Calendario");

// REGISTRAR ALERTA
router.post("/", async (req, res) => {
  try {
    const nuevoCalendario = new Calendario(req.body);
    await nuevoCalendario.save();
    res.status(201).json({message: "Vinculo registrado correctamente"});

  } catch (error) {
    console.log(error);
    res.status(500).json({error: "Error al registrar alerta"});
  }
});

// OBTENER ALERTAS
router.get("/", async (req, res) => {
  try {
    const calendarios = await Calendario.find();
    res.json(calendarios);
  } catch (error) {
    console.log(error);
    res.status(500).json({error: "Error al obtener vinculos"});
  }
});

// ACTUALIZAR
router.put("/:id", async (req, res) => {
  try {
    await Calendario.findByIdAndUpdate(req.params.id,req.body);
    res.json({message: "Alerta actualizada"});
  } catch (error) {console.log(error);
    res.status(500).json({error: "Error al actualizar"});
  }
});

// ELIMINAR
router.delete("/:id", async (req, res) => {
  try {
    await Calendario.findByIdAndDelete(req.params.id);
    res.json({message: "Alerta eliminada"});
  } catch (error) {
    console.log(error);
    res.status(500).json({error: "Error al eliminar"});
  }
});

module.exports = router;