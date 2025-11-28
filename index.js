const express = require("express")   // importing express library
const connectDb = require("./config/connectDB")  // import 
const { registerHandler, loginhandler, fetchUserhandler } = require("./controllers/userController")
const bodyParser = require("body-parser")
const cors = require("cors")
const isAuth = require("./middlewares/IsAuthorised")
const { 
    createPost, 
    likePost, 
    commentOnPost, 
    reportComment, 
    editComment 
} = require("./controllers/postControllers")
const multMid = require("./middlewares/multer")




const app = express()
const port = 4000


connectDb()


// middleware 
app.use(bodyParser.json())
app.use(cors())   // ready made cors policy used in middleware



// express is having manual routing ........


app.get("/", (req, res) => { res.send("hello from the server ") })

// User routes
app.post("/user/register", registerHandler)
app.post("/user/login", loginhandler)
app.get("/user/verify/:token", isAuth, fetchUserhandler)
app.get("/user/bio", isAuth, () => {})


// Post routes
app.post("/post/create", isAuth, multMid, createPost)
app.get("/post/like", isAuth, likePost)
app.post("/post/comment", isAuth, commentOnPost)
app.put("/post/comment/edit", isAuth, editComment)
app.put("/post/comment/report", isAuth, reportComment)




app.listen(port, () => { console.log(`server listening on port ${port}`) })
