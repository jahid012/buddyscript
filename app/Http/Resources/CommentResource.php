<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CommentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'post_id' => $this->post_id,
            'parent_id' => $this->parent_id,
            'body' => $this->body,
            'created_at' => $this->created_at,
            'author' => new UserResource($this->whenLoaded('user')),
            'is_owner' => $request->user()?->id === $this->user_id,
            'likes_count' => (int) ($this->likes_count ?? 0),
            'liked_by_me' => (bool) ($this->liked_by_me ?? false),
            'replies_count' => (int) ($this->replies_count ?? 0),
            'replies' => CommentResource::collection($this->whenLoaded('replies')),
        ];
    }
}
