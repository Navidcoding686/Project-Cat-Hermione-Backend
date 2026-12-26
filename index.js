import express from "express"; 
import { MongoClient } from 'mongodb';
import cors from 'cors';
import 'dotenv/config'
const app = express(); 
const port = 8000; 

app.use(cors());
app.use(express.json());



const client = new MongoClient(process.env.MONGODB_URI);
const mongoClient = await connectToMongoDB();
const db = mongoClient.db("backend-server");
const collection = db.collection("create-events");


//api making
app.post("/create-events", (req, res) => {
  const data = req.body;

  res.json({ message: "API working" });
});

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}


app.get("/", (req, res) => { 
res.send("Hello World from PH.."); 
}); 
app.listen(port, () => { 
console.log(`Example app listening on port ${port}`); 
}); 