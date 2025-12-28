const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const billingSchema = new Schema({
    billno: {
        type: String,
    },
    date:{
        type: String,
    },
    items: [
        {
            item: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "inventory"
            },
            quantity: {
                type: Number
            }
        }
    ],
    total: {
        type: Number
    },
    totalcost:{
        type:Number
    },
    profit:{
        type:Number
    }
}, { timestamps: true });


module.exports = mongoose.model("bill", billingSchema);