const { uploadToCloudinary } = require("../config/cloudinary")
const { Post } = require("../models/post")



const createPost = async (req, res) => {
    try {
        const { postCaption } = req.body

        const file = req.file.path    // problem hai because multer ko config kiye bager nahi chalehga 

        let { userId } = req.user

        const postPicUrl = await uploadToCloudinary(file)

        const newPost = await new Post({ userId, postCaption, postPicUrl })    // post will be created in context 

        await newPost.save()     // save will execute the query on mongo server

        //const newpost = await Post.create({postCaption})    // directly executes on mongo  serrver 

        return res.status(201).json({ 
            message: "Post created Successfully !",
            postId: newPost._id  // Added for testing
        })

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Internal server Error !" })
    }
}



const likePost = async (req, res) => {
    try {
        // const postId = req.query.postId  
        const { postId } = req.query
        const { userId } = req.user

        let post = await Post.findById(postId)

        if (post === null) {
            return res.status(404).json({ message: "Post not Found!" })
        }

        const alreadyLiked = post.likes.some(like => like.userId.toString() === userId.toString())

        if (alreadyLiked) {
            // remove Like 
            post.likes = post.likes.filter(like => like.userId.toString() !== userId.toString())
            await post.save()
            return res.json({ message: "Post unliked successfully!" })

        } else {
            post.likes.push({ userId })
            await post.save()
            return res.json({ message: "Post Liked Successfully!" })
        }

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Internal server Error!" })
    }
}



const commentOnPost = async (req, res) => {
    try {
        const { postId } = req.query
        const { userId } = req.user
        const { text } = req.body

        let post = await Post.findById(postId)

        if (!post) {
            return res.status(404).json({ message: "Post not found!" })
        }

        const commentOBJ = {
            text: text,
            userId: userId
        }

        post.comments.push(commentOBJ)
        await post.save()

        const addedComment = post.comments[post.comments.length - 1]

        return res.json({ 
            message: "Comment Successful!",
            commentId: addedComment._id  // Added for testing
        })

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Internal server Error!" })
    }
}


const reportComment = async (req, res) => {
    try {
        const { postId, commentId } = req.query
        const { userId } = req.user

        const post = await Post.findOneAndUpdate(
            { 
                _id: postId, 
                "comments._id": commentId 
            },
            { 
                $set: { "comments.$.isReported": true } 
            },
            { new: true }
        )

        if (!post) {
            return res.status(404).json({ message: "Post or Comment not found!" })
        }

        return res.json({ message: "Comment reported successfully!" })

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Internal server Error!" })
    }
}


const editComment = async (req, res) => {
    try {
        const { postId, commentId } = req.query
        const { userId } = req.user
        const { text } = req.body

        const post = await Post.findOneAndUpdate(
            { 
                _id: postId, 
                "comments._id": commentId,
                "comments.userId": userId  // Ensure user owns the comment
            },
            { 
                $set: { 
                    "comments.$.text": text,
                    "comments.$.isEdited": true 
                } 
            },
            { new: true }
        )

        if (!post) {
            return res.status(404).json({ message: "Post or Comment not found, or unauthorized!" })
        }

        return res.json({ message: "Comment edited successfully!" })

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Internal server Error!" })
    }
}


module.exports = { 
    createPost, 
    likePost, 
    commentOnPost, 
    reportComment, 
    editComment 
}
