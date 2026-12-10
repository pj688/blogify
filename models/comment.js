//Defines the Comment schema and creates the Comment model for storing comment data in MongoDB.

const {Schema,model} = require("mongoose");

const commentSchema = new Schema({
    content: {
        type:String,
        required:true,
    },
    blogId: {
        type:Schema.Types.ObjectId,
        ref: "blog",
    },
    createdBy: {
        type:Schema.Types.ObjectId,
        ref: "user",
    },
},
 {timestamps: true}
);

const Comment = model("comment", commentSchema);

module.exports = Comment;