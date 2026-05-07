
import { elastic, INDEX_NAME } from "./index.js";

interface SearchDocument {
  tenantId: string;
  title: string;
  content: string;
}

export async function searchDocuments(tenantId:string, query: string) {
    const result = await elastic.search<SearchDocument>({
        index: INDEX_NAME,
        query:{
            bool:{
                filter:[
                    {
                        term:{
                            tenantId
                        },
                    },
                ],
                must:[
                    {
                        multi_match:{
                            query,
                            fields:["title^2", "content"],
                            fuzziness:"AUTO"
                        },
                    },
                ],
            },
        },
        highlight:{
            fields:{
                title:{},
                content:{},
            }
        }
    });

   
    return result.hits.hits.map((hit) => ({
         id: hit._id,
         score: hit._score,
         ...(hit._source) ?? {},
         highlight: hit.highlight,
    }));
}