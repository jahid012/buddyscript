<?php

namespace App\Http\Controllers;

use App\Http\Resources\UserResource;
use App\Models\Comment;
use App\Models\Post;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LikeController extends Controller
{
    public function togglePost(Request $request, Post $post): JsonResponse
    {
        return $this->toggle($request, $post);
    }

    public function toggleComment(Request $request, Comment $comment): JsonResponse
    {
        return $this->toggle($request, $comment);
    }

    public function postLikers(Post $post)
    {
        return $this->likers($post);
    }

    public function commentLikers(Comment $comment)
    {
        return $this->likers($comment);
    }

    /**
     * Like toggle.
     */
    protected function toggle(Request $request, Model $likeable): JsonResponse
    {
        $userId = $request->user()->id;

        /** @var MorphMany $likes */
        $likes = $likeable->likes();
        $existing = $likes->where('user_id', $userId)->first();

        if ($existing) {
            $existing->delete();
            $liked = false;
        } else {
            $likes->create(['user_id' => $userId]);
            $liked = true;
        }

        return response()->json([
            'liked' => $liked,
            'likes_count' => $likeable->likes()->count(),
        ]);
    }

    /**
     * Paginated list of liked users. Newest first.
     */
    protected function likers(Model $likeable)
    {
        $users = $likeable->likes()
            ->with('user')
            ->latest('id')
            ->cursorPaginate(20)
            ->through(fn ($like) => $like->user);

        return UserResource::collection($users);
    }
}
