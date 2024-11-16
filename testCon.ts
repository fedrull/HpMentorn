import { error } from "console";
import { Client } from "pg";

const client = new Client ({
    host: "127.0.0.1",
    port: 5432,
    user: "hpmentorn_user",
    password: "hpadmin",
    databse: "hpmentorn"

});

client.connect()
    .then(()=> {
        console.log('Connected tp PostgresSQL successfully');
        client.end();
    })
    .catch(err => {
        console.error('Error connecting tp PostgresSQL', err.message);
    });
