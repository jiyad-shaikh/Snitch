import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type:String,
    },
    seller:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    price: {
        amount:{
            type: Number,
            required: true
        },
        currency: {
            type: String,
            enum: ["USD", "INR", "EUR", "GBP"],
            default: "INR"
        }
    },
    images:[
        {
            url:{
                type: String,
                required:true,
            },
        }
    ],
    variants:[
        {
            images:[
                {
                    url:{
                        type: String,
                        required: true
                        }
                }
            ],

            stock: {
                type: Number,
                default: 0
                },
            atrributes: {
                type : Map,
                of: String
            },
            price:{
                amount: {
                    type: String,
                    required: true
                },
                currency : {
                    type: String,
                    enum: ["INR" , "USD", "EUR", "GBP"],
                    default: "INR"
                }
            }
        },   
    ]
}, { timestamps : true })

const productModel = mongoose.model('product', productSchema);

export default productModel;