import {Client,Account} from "appwrite";
const client = new Client()
  .setEndpoint('https://cloud.appwrite.io/v1')
  .setProject('67209fc400154e1f609a');
const account= new Account(client)
export {Account, Client};