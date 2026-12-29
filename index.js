import express from "express"; 
import { MongoClient } from 'mongodb';
import { ObjectId } from 'mongodb';
import cors from 'cors';
import 'dotenv/config'
import { jwtVerify, createRemoteJWKSet } from 'jose'
const app = express(); 
const port = 8000; 

app.use(cors());
app.use(express.json());



const client = new MongoClient(process.env.MONGODB_URI);
const mongoClient = await connectToMongoDB();
const db = mongoClient.db("backend-server");
const eventcollection = db.collection("create-events");
const myCreatedEventsCollection = db.collection("my-created-events");
const joinedEventsCollection = db.collection("joined-events");

//verify
const verifyToken = async (req,res,next)=>{
    const authHeader = req.headers.authorization
    if(!authHeader){
      return res.status(401).send({msg:"Unauthorized"});
    }
    const token = authHeader.split(" ")[1]
    if (!token){
      return res.status(401).send({msg:"Unauthorized"});
    }
   
    const JWKS = createRemoteJWKSet(new URL('http://localhost:3000/api/auth/jwks'))
     try {
    const { payload } = await jwtVerify(token, JWKS)
    next();
    } catch (error) {
      return res.status(500).send({msg: "Server Error"});

    }  
}


//api making
app.post("/create-events", verifyToken ,async (req, res) => {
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

app.get("/featured-events", async (req, res) => {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  const result = await eventcollection
    .find({ eventDate: { $gte: today } })
    .sort({ eventDate: 1 })
    .limit(6)
    .toArray();
  res.send(result);
});

app.get("/event-categories", async(req, res)=>{
  const result = await eventcollection.distinct("eventType");
  res.send(result);
})

app.get("/events-by-type/:type", async(req, res)=>{
  const { type } = req.params;
  const result = await eventcollection.find({ eventType: type }).toArray();
  res.send(result);
})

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
app.get("/upcoming-event/:id",verifyToken, async (req, res) => {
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

app.post("/joined-events", async (req, res) => {
  const { eventId, email } = req.body;
  const already = await joinedEventsCollection.findOne({ eventId, email });
  if (already) {
    return res.send({ message: "You already joined this event" });
  }
  await joinedEventsCollection.insertOne({ eventId, email });
  res.send({ message: "Joined successfully" });
});

app.get("/joined-events/:email", async (req, res) => {
  const { email } = req.params;
  const joins = await joinedEventsCollection.find({ email }).toArray();
  const ids = joins.map((join) => new ObjectId(join.eventId));
  const result = await eventcollection.find({ _id: { $in: ids } }).toArray();
  res.send(result);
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