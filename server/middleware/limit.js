const Tenant = require("../models/Tenant.js");
const Note = require('../models/Note.js');



module.exports = async function (req , res , next){

    const tenant = await Tenant.findById(req.user.tenantId);
    if(!tenant) return res.status(400).send({message: "Tenant not found"});

    if(tenant.plan === "pro" ) return next();

    const notesCount = await Note.countDocuments({tenantId: tenant._id}); 

    if(notesCount >= tenant.noteLimit) return res.status(403).send({message: "Note limit reached. Please upgrade your plan."}); 
    next();
}
