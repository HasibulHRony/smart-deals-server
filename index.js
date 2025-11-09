require('dotenv').config()
const express = require('express')
const app = express()
const port = process.env.PORT || 3000
const cors = require('cors')
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');


const uri = `mongodb+srv://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@practicecluster1.opxblvd.mongodb.net/?appName=PracticeCluster1`;

//middleware
app.use(cors())
app.use(express.json())


const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});


async function run() {
  try {
    await client.connect();
    const db = client.db("smart_db")
    const productsCollection = db.collection("products")
    const bidsCollection = db.collection("bids")
    const usersCollection = db.collection("smart_users")


    //products api
    app.post("/products", async (req, res) => {
      const newProduct = req.body;
      const result = await productsCollection.insertOne(newProduct)
      res.send(result)
    })

    app.get("/products", async (req, res) => {
      const cursor = productsCollection.find()
      const result = await cursor.toArray()
      res.send(result)
      console.log(result)
    })

    app.get("/products/:id", async (req, res) => {
      const id = req.params.id
      // const data = req.body
      const query = { _id: new ObjectId(id) }
      const result = await productsCollection.findOne(query)
      console.log(result)
      res.send(result)
    })


    app.get("/latest-products", async (req, res) => {
      const cursor = productsCollection.find().sort({ created_at: -1 }).limit(6);
      const result = await cursor.toArray()
      res.send(result)
    })



    app.delete("/products/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await productsCollection.deleteOne(query)
      if (result.deletedCount) {
        console.log("deleted successfully")
      } else {
        console.log('there is an error')
      }
      res.send(result)
    })


    app.patch("/products/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const updateProduct = req.body;
      // const update = {
      //   "name": newData.name,
      //   "brand":  newData.brand
      // }
      // const option = {}
      const updatedData = {
        $set: {
          name: updateProduct.name,
          brand: updateProduct.brand
        }
      }
      const result = await productsCollection.updateOne(query, updatedData)
      res.send(result)
      if (result.modifiedCount) {
        console.log("modified successfully")
      }
    })


    app.put("/products/:id", async (req, res) => {
      const id = req.params.id
      const query = { _id: new ObjectId(id) }
      const updatedData = req.body;

      const result = await productsCollection.replaceOne(query, updatedData)
      res.send(result)
      if (result.modifiedCount) {
        console.log("Replace successfully done")
      }

    })


    //users api
    app.post("/users", async (req, res) => {
      const newUser = req.body;


      const email = req.body.email
      const query = { email: email }
      const existingUser = await usersCollection.findOne(query)
      if (existingUser) {
        res.send({ message: "already exists an account" })
      } else {
        const result = await usersCollection.insertOne(newUser)
        res.send(result)
      }
    })


    //bids related apis

    app.post("/bids", async (req, res) => {
      const newBid = req.body
      const result = await bidsCollection.insertOne(newBid)
      res.send(result)
      if (result.insertedId) {
        console.log(newBid)
      }
    })


    app.delete("/bids/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) }
      const result = await bidsCollection.deleteOne(query)
      res.send(result)
      if (result.deletedCount) {
        console.log(query, "id containing data deleted")
      }
    })


    app.get("/bids/:id", async (req, res) => {
      const id = req.params.id
      const query = { _id: new ObjectId(id) }
      const result = await bidsCollection.findOne(query)
      res.send(result)
      console.log(result)
    })

    app.get("/products/bids/:productId", async (req, res) => {
      const productId = req.params.productId;
      const query = { product: productId };
      const cursor = bidsCollection.find(query).sort({ bid_price: -1 })
      const result = await cursor.toArray()
      res.send(result)
      console.log(result)
    })


    app.get("/bids", async (req, res) => {
      const cursor = bidsCollection.find()
      const result = await cursor.toArray()
      res.send(result)
      console.log(result)
    })

    app.get('/bids', async (req, res) => {
      const email = req.query.email;
      const query = {};
      if (email) {
        query.buyer_email = email;
      }

      const cursor = bidsCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    })

    app.get("/bids", async (req, res) => {
      const email = req.query.email;
      const query = {}
      if (email) {
        query.buyer_email = email
      }
      const cursor = bidsCollection.find(query)
      const result = await cursor.toArray()
      res.send(result)
      console.log(result)
    })

    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})