<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePostRequest;
use App\Http\Resources\PostResource;
use App\Models\Post;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PostController extends Controller
{
    /**
     * Paginated feed, newest first, with like and comment counts.
     */
    public function index(Request $request)
    {
        $userId = $request->user()->id;

        $posts = Post::query()
            ->visibleTo($request->user())
            ->with('user')
            ->withCount(['likes', 'allComments as comments_count'])
            ->withCount(['likes as liked_by_me' => fn ($q) => $q->where('user_id', $userId)])
            ->orderByDesc('id')
            ->cursorPaginate(10);

        return PostResource::collection($posts);
    }

    /**
     * Create a post for the authenticated user.
     */
    public function store(StorePostRequest $request): JsonResponse
    {
        $data = $request->safe()->only(['body', 'visibility']);

        if ($request->hasFile('image')) {
            $data['image_path'] = $request->file('image')->store('posts', 'public');
        }

        $post = $request->user()->posts()->create($data);
        $post->load('user')->loadCount(['likes', 'allComments as comments_count']);

        return (new PostResource($post))->response()->setStatusCode(201);
    }

    /**
     * Delete post.
     */
    public function destroy(Request $request, Post $post): JsonResponse
    {
        abort_unless($post->user_id === $request->user()->id, 403);

        $post->delete();

        return response()->json(['message' => 'Post deleted.']);
    }
}
