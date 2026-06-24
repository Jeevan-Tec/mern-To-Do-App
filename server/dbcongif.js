import { MongoClient } from "mongodb"

const url="mongodb+srv://dinnehallij_db_user:RUyJUZj5tMlI0qK7@cluster0.d6ffxje.mongodb.net/?appName=Cluster0"
const dbName="node-project"
export const collectionName="todo"
const client = new MongoClient(url)


export const connection = async()=>{

    const connect = await client.connect();
    return await connect.db(dbName)
}