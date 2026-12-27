import express from "express"; 
import { MongoClient } from 'mongodb';
import { ObjectId } from 'mongodb';
import cors from 'cors';
import 'dotenv/config'
const app = express(); 
const port = 8000; 

app.use(cors());
app.use(express.json());



const client = new MongoClient(process.env.MONGODB_URI);
const mongoClient = await connectToMongoDB();
const db = mongoClient.db("backend-server");
const eventcollection = db.collection("create-events");
const myCreatedEventsCollection = db.collection("my-created-events");


//api making
app.post("/create-events", async (req, res) => {
  const data = req.body;
  const result = await eventcollection.insertOne(data);
  console.log(result);
  res.send({ result });
});

app.post("/my-created-events", async (req, res) => {
  const data = req.body;

  const result = await myCreatedEventsCollection.insertOne(data);

  console.log(result);

  res.send({ result });
});

//api getting
app.get("/upcoming-events",async (req, res) => {
  const result = await eventcollection.find({}).toArray();
  res.send(result);
});

//manage event api
app.get("/managed-events/:email", async (req, res) => {
  const {email} = req.params;
  const result = await myCreatedEventsCollection.find({ email: email }).toArray();
  res.send(result);
});
app.delete("/managed-events/:id", async(req,res)=>{
  const {id} = req.params;
  const result = await myCreatedEventsCollection.deleteOne({_id: new ObjectId(id)});
  res.send(result);
})

//details api
app.get("/upcoming-event/:id", async (req, res) => {
  const {id} = req.params;
  const result = await eventcollection.findOne({ _id: new ObjectId(id) });
  res.send(result);
});
//update
app.patch("/managed-events/:id",async(req,res) =>{
  const {id} = req.params
  const updatedData = req.body
  const result = await myCreatedEventsCollection.updateOne(
    {_id: new ObjectId(id)},
    {$set: updatedData}
  )
  res.json(result)
})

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