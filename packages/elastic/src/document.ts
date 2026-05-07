import { elastic, INDEX_NAME } from "./index.js";

type IndexDocumentInput = {
    id: string;
    tenantId: string;
    title: string;
    content: string;
    createdAt: Date;
}

export async function indexDocument(doc:IndexDocumentInput )
{
    await elastic.index({
        index: INDEX_NAME,
        id: doc.id,
        document: doc,
        refresh: true
    })
}

export async function deleteDocument(id: string){
    try{
        await elastic.delete({
            index: INDEX_NAME,
            id,
            refresh: true,
        })
    } catch {
        console.log("document already removed from index");
    }
}