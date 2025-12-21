import api from "@/lib/axios";
import type { Idea } from "@/types";

export const fetchIdeas = async (limit?: number): Promise<Idea[]> => {
  const res = await api.get("/ideas", {
    params: limit ? { _limit: limit } : {},
  });
  //console.log(res.data);
  return res.data;
};

export const fetchIdea = async (ideaId: string): Promise<Idea> => {
  const res = await api.get(`/ideas/${ideaId}`);
  return res.data;
};

// this function will be called in the form for routes/ideas/new
// POST request, so creating and inserting new data into db
export const createIdea = async (newIdea: {
  title: string;
  summary: string;
  description: string;
  tags: string[];
}): Promise<Idea> => {
  const res = await api.post("/ideas", {
    ...newIdea,
    createdAt: new Date().toISOString(),
  });
  return res.data;
};

// Delete
// technically we dont need to return anything but TypeScript requires
// so thats why its returning a Promise<void>
export const deleteIdea = async (ideaId: string): Promise<void> => {
  const res = await api.delete(`/ideas/${ideaId}`);
  // console.log("invoking delete ", res);
};

// Update
// Edit a record
// create an instance to hold the data, which is updatedData
// add the fields to hold,
// then do the put request, and the 2nd argument will be updateddata
// the data at the desired index will be overridden
export const updateIdea = async (
  ideaId: string,
  updatedData: {
    title: string;
    summary: string;
    description: string;
    tags: string[];
  }
): Promise<Idea> => {
  const res = await api.put(`ideas/${ideaId}`, updatedData);
  // console.log("invoking update method", res);
  return res.data;
};

//int plus(int a, int b) {
//return a+b
//}
