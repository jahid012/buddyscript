<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PostResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'body' => $this->body,
            'image_url' => $this->image_url,
            'visibility' => $this->visibility,
            'created_at' => $this->created_at,
            'author' => new UserResource($this->whenLoaded('user')),
            'is_owner' => $request->user()?->id === $this->user_id,
            'likes_count' => (int) ($this->likes_count ?? 0),
            'comments_count' => (int) ($this->comments_count ?? 0),
            // `liked_by_me` is computed as a constrained count (0/1) in the query.
            'liked_by_me' => (bool) ($this->liked_by_me ?? false),
            'comments' => CommentResource::collection($this->whenLoaded('comments')),
        ];
    }
}
