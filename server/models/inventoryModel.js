const mongoose=require("mongoose");

const Schema=mongoose.Schema;

const InventorySchema=new Schema(
    {
        name:{
            type:String
        },
        sku:{
            type:String,
        },
        category:{
            type:String
        },
        quantity:{
            type:Number
        },
        minstock:{
            type:Number
        },
        cost:{
            type:Number
        },
        price:{
            type:Number
        },
        
    },
    {timestamps:true}
);

module.exports=mongoose.model("inventory",InventorySchema);