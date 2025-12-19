import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { fetchIdea, deleteIdea } from "@/api/ideas";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/context/AuthContext";

// IMPORTANT NOTE: this runs on the client/ UI /frontend so never call data from API keys or Secret Data
/* add to async fetchIdea() with TanStack Query that creates CACHING */
/* Version 0.1 Implementation below */
/*
const fetchIdea = async (ideaId: string): Promise<Idea> => {
  const res = await fetch(`/api/ideas/${ideaId}`);

  if (!res.ok) throw new Error("failed to fetch data");
  return res.json();
};

/* TanStack Query implementation 
const ideaQueryOptions = (ideaId: string) =>
  queryOptions({
    queryKey: ["idea", ideaId],
    queryFn: () => fetchIdea(ideaId),
  });

export const Route = createFileRoute("/ideas/$ideaId/")({
  component: IdeaDetailsPage,
  loader: async ({ params, context: { queryClient } }) => {
    return queryClient.ensureQueryData(ideaQueryOptions(params.ideaId));
  },
});

function IdeaDetailsPage() {
  //  const idea = Route.useLoaderData();
  const { ideaId } = Route.useParams();
  const { data: idea } = useSuspenseQuery(ideaQueryOptions(ideaId));
  return (
    <div className="p-4">
      <Link to="/ideas" className="text-blue-500 underline block mb-4">
        Back to Ideas
      </Link>
      <h2 className="text-2xl font-bold">{idea.title}</h2>
      <p className="mt-2">{idea.description}</p>
    </div>
  );
}
*/
/* Version 0.2 replacing fetch with Axios which allows browsers and node js
  -Interceptors, Request Cancellation and Automatic JSON transformation
  - Axios allows intercepters with each API call
  - We're using JSON webtokens and refresh tokens by attaching a token to each
  request, and Axios Interceptors will check authentification
*/

/* TanStack Query implementation */
const ideaQueryOptions = (ideaId: string) =>
  queryOptions({
    queryKey: ["idea", ideaId],
    queryFn: () => fetchIdea(ideaId),
  });

export const Route = createFileRoute("/ideas/$ideaId/")({
  component: IdeaDetailsPage,
  loader: async ({ params, context: { queryClient } }) => {
    return queryClient.ensureQueryData(ideaQueryOptions(params.ideaId));
  },
});

function IdeaDetailsPage() {
  //  const idea = Route.useLoaderData();
  const navigate = useNavigate();
  const { ideaId } = Route.useParams();
  const { data: idea } = useSuspenseQuery(ideaQueryOptions(ideaId));

  const { user } = useAuth();

  /* we're using useMutation because we're POSTING into db, we're mutating db 
    it's also because we're implementing TanStack Query, which gives us access to useMutation({})
  */
  const { mutateAsync: deleteMutate, isPending } = useMutation({
    mutationFn: () => deleteIdea(ideaId),
    onSuccess: () => {
      navigate({ to: "/ideas" });
    },
  });

  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this idea?"
    );

    if (confirmDelete) {
      await deleteMutate();
    }
  };

  return (
    <div className="p-4">
      <Link to="/ideas" className="text-blue-500 underline block mb-4">
        Back to Ideas
      </Link>
      <h2 className="text-2xl font-bold">{idea.title}</h2>
      <p className="mt-2">{idea.description}</p>

      {/**
       * check if theres a user and the user_id == idea.user then give them access controls
       * otherwise show nothing
       */}
      {user && user.id === idea.user && (
        <>
          {/* edit link, this will need to be re-editted for an authenticated user */}
          <Link
            to="/ideas/$ideaId/edit"
            params={{ ideaId }}
            className="inline-block text-sm bg-yellow-500 hover:bg-yellow-600 text-white mt-4 mr-2 px-4 py-2 rounded transition"
          >
            Edit
          </Link>

          {/* Delete button */}
          <button
            onClick={handleDelete}
            disabled={isPending}
            className="text-sm bg-red-600 hover:bg-red-700 text-white mt-4 px-4 py-2 rounded transition disabled:opacity:50"
          >
            {isPending ? "Deleting..." : "Delete"}
          </button>
        </>
      )}
    </div>
  );
}
