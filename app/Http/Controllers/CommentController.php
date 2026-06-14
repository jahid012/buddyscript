<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCommentRequest;
use App\Http\Resources\CommentResource;
use App\Models\Comment;
use App\Models\Post;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class CommentController extends Controller
{
    /**
     * Top-level comments for a post.
     */
    public function index(Request $request, Post $post)
    {
        $this->authorizePostVisibility($request, $post);

        $userId = $request->user()->id;

        $comments = $post->comments()
            ->with('user')
            ->withCount('replies')
            ->withCount(['likes', 'likes as liked_by_me' => fn ($q) => $q->where('user_id', $userId)])
            ->with(['replies' => function ($q) use ($userId) {
                $q->with('user')
                    ->withCount(['likes', 'likes as liked_by_me' => fn ($lq) => $lq->where('user_id', $userId)])
                    ->orderBy('id');
            }])
            ->orderByDesc('id')
            ->cursorPaginate(10);

        return CommentResource::collection($comments);
    }

    /**
     * Store comment.
     */
    public function store(StoreCommentRequest $request, Post $post): JsonResponse
    {
        $this->authorizePostVisibility($request, $post);

        $parentId = $request->input('parent_id');

        if ($parentId) {

            $parent = Comment::where('post_id', $post->id)->findOrFail($parentId);
            $parentId = $parent->parent_id ?? $parent->id;
        }

        $comment = $post->comments()->make([
            'body' => $request->string('body'),
            'parent_id' => $parentId,
        ]);
        $comment->user_id = $request->user()->id;
        $comment->save();

        $comment->load('user')->loadCount('replies');

        return (new CommentResource($comment))->response()->setStatusCode(201);
    }

    /**
     * Delete comment
     */
    public function destroy(Request $request, Comment $comment): JsonResponse
    {
        abort_unless($comment->user_id === $request->user()->id, 403);

        $comment->delete();

        return response()->json(['message' => 'Comment deleted.']);
    }

    /**
     * Comments are only readable on posts the user can see.
     */
    protected function authorizePostVisibility(Request $request, Post $post): void
    {
        if ($post->visibility === 'private' && $post->user_id !== $request->user()->id) {
            throw ValidationException::withMessages(['post' => 'Post not found.']);
        }
    }
}
