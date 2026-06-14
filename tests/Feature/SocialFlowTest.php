<?php

namespace Tests\Feature;

use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SocialFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_login_and_current_user(): void
    {
        $res = $this->postJson('/api/register', [
            'first_name' => 'Ada',
            'last_name' => 'Lovelace',
            'email' => 'ada@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $res->assertCreated()->assertJsonPath('data.name', 'Ada Lovelace');
        $this->assertAuthenticated();

        $this->getJson('/api/user')->assertOk()->assertJsonPath('data.email', 'ada@example.com');
    }

    public function test_duplicate_email_and_bad_credentials_are_rejected(): void
    {
        User::factory()->create(['email' => 'dup@example.com']);

        $this->postJson('/api/register', [
            'first_name' => 'A', 'last_name' => 'B',
            'email' => 'dup@example.com',
            'password' => 'password123', 'password_confirmation' => 'password123',
        ])->assertStatus(422);

        $this->postJson('/api/login', ['email' => 'dup@example.com', 'password' => 'wrong'])
            ->assertStatus(422);
    }

    public function test_feed_is_blocked_for_guests(): void
    {
        $this->getJson('/api/posts')->assertUnauthorized();
    }

    public function test_posts_are_listed_newest_first(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $this->postJson('/api/posts', ['body' => 'first', 'visibility' => 'public'])->assertCreated();
        $this->postJson('/api/posts', ['body' => 'second', 'visibility' => 'public'])->assertCreated();

        $res = $this->getJson('/api/posts')->assertOk();
        $this->assertSame('second', $res->json('data.0.body'));
        $this->assertSame('first', $res->json('data.1.body'));
    }

    public function test_private_posts_are_hidden_from_others(): void
    {
        $author = User::factory()->create();
        $other = User::factory()->create();

        $this->actingAs($author)
            ->postJson('/api/posts', ['body' => 'secret', 'visibility' => 'private'])
            ->assertCreated();

        $this->actingAs($other);
        $this->assertCount(0, $this->getJson('/api/posts')->json('data'));

        $this->actingAs($author);
        $this->assertCount(1, $this->getJson('/api/posts')->json('data'));
    }

    public function test_post_requires_body_or_image(): void
    {
        $this->actingAs(User::factory()->create());
        $this->postJson('/api/posts', ['visibility' => 'public'])->assertStatus(422);
    }

    public function test_post_likes_toggle_and_likers_are_listed(): void
    {
        $author = User::factory()->create();
        $liker = User::factory()->create();
        $post = $author->posts()->create(['body' => 'hi', 'visibility' => 'public']);

        $this->actingAs($liker);
        $this->postJson("/api/posts/{$post->id}/like")->assertOk()->assertJson(['liked' => true, 'likes_count' => 1]);
        $this->postJson("/api/posts/{$post->id}/like")->assertOk()->assertJson(['liked' => false, 'likes_count' => 0]);

        $this->postJson("/api/posts/{$post->id}/like");
        $this->assertSame($liker->name, $this->getJson("/api/posts/{$post->id}/likers")->json('data.0.name'));
        $this->assertTrue($this->getJson('/api/posts')->json('data.0.liked_by_me'));
    }

    public function test_comments_replies_and_comment_likes(): void
    {
        $author = User::factory()->create();
        $post = $author->posts()->create(['body' => 'hi', 'visibility' => 'public']);
        $this->actingAs($author);

        $comment = $this->postJson("/api/posts/{$post->id}/comments", ['body' => 'nice'])
            ->assertCreated()->json('data');

        $this->postJson("/api/posts/{$post->id}/comments", ['body' => 'thanks', 'parent_id' => $comment['id']])
            ->assertCreated()->assertJsonPath('data.parent_id', $comment['id']);

        $this->postJson("/api/comments/{$comment['id']}/like")
            ->assertOk()->assertJson(['liked' => true, 'likes_count' => 1]);

        $list = $this->getJson("/api/posts/{$post->id}/comments")->assertOk();
        $this->assertCount(1, $list->json('data.0.replies'));
        $this->assertSame(1, $list->json('data.0.likes_count'));
        $this->assertTrue($list->json('data.0.liked_by_me'));

        $this->assertSame(2, $this->getJson('/api/posts')->json('data.0.comments_count'));
    }

    public function test_only_author_can_delete_post(): void
    {
        $author = User::factory()->create();
        $other = User::factory()->create();
        $post = $author->posts()->create(['body' => 'hi', 'visibility' => 'public']);

        $this->actingAs($other)->deleteJson("/api/posts/{$post->id}")->assertForbidden();

        $this->actingAs($author)->deleteJson("/api/posts/{$post->id}")->assertOk();
        $this->assertSame(0, Post::count());
    }
}
