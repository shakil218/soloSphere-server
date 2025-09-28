const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const port = process.env.PORT || 5000;

const app = express();

const corsOptions = {
  origin: ["http://localhost:5173", "http://localhost:5000"],
  credentials: true,
  optionSuccessStatus: 200,
};

app.use(express.json());
app.use(cors(corsOptions));

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.fd9rplp.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();

    // create database collection
    const jobsCollection = client.db("soloSphereDB").collection("jobs");
    const bidsCollection = client.db("soloSphereDB").collection("bids");

    // Job related APIs
    // get all jobs to filtering a specific user pass the email query
    app.get("/jobs", async (req, res) => {
      try {
        const email = req.query.email; // extract email from query string
        let query = {};

        if (email) {
          query = { "buyer.email": email }; // filter by nested field
        }

        const result = await jobsCollection.find(query).toArray();
        res.send(result);
      } catch (error) {
        console.error("Error fetching jobs:", error);
        res.status(500).send({ message: "Server error" });
      }
    });

    // get a specific single job in database
    app.get("/jobs/:id", async (req, res) => {
      const id = req.params.id;
      console.log(id);
      const query = { _id: new ObjectId(id) };
      const result = await jobsCollection.findOne(query);
      res.send(result);
    });

    // post a job to db
    app.post("/jobs", async (req, res) => {
      const jobData = req.body;
      const result = await jobsCollection.insertOne(jobData);
      res.send(result);
    });

    // Bid Related APIs

    // get bid data to db with a specific user
    app.get("/bid", async (req, res) => {
      const email = req.query.email;
      const query = { email };
      const result = await bidsCollection.find(query).toArray();
      res.send(result);
    });

    // get all bids data to db with a specific job
    app.get("/bid-requests", async (req, res) => {
      const email = req.query.buyer_email;
      const query = { buyer_email:email };
      const result = await bidsCollection.find(query).toArray();
      res.send(result);
    });

    // post bid data to db
    app.post("/bid", async (req, res) => {
      const bidData = req.body;
      const result = await bidsCollection.insertOne(bidData);
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Hello from SoloSphere Server!");
});

app.listen(port, () => {
  console.log(`SoloSphere server is running on port:${port}`);
});
