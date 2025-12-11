const mongoose=require('mongoose')
const dbConnect=async()=>{
  //  await mongoose.connect('mongodb+srv://nehakaur816:lc8BrAchKsROaRdm@cluster0.ygc8u.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0')
    await mongoose.connect('mongodb://127.0.0.1:27017')
    console.log("Connected to database.")
}
module.exports=dbConnect
