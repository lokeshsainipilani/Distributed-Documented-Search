
import { elastic, INDEX_NAME } from "./index.js";


export async function createIndex() {
    const exists = await elastic.indices.exists({
        index: INDEX_NAME,
    });
    
    if(exists){
        console.log("ElasticSearch index already exists");
        return;
    }

    await elastic.indices.create({
        index: INDEX_NAME,
        mappings:{
            properties: {
                id: {type:"keyword"},
                tenantId: {type:"keyword"},
                title: {
                    type: "text",
                    analyzer: "standard"
                },
                content: {
                    type:"text",
                    analyzer:"standard"
                },
                createdAt:{
                    type: "date"
                }
            }
        }
    });
    console.log("ElasticSearch index created");
};
