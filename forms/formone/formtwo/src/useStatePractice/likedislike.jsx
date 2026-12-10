export const LikeSystem = () => {
  const [posts, setPosts] = useState([
    {
      id: 1,
      title: "React Hooks",
      liked: false,
      likes: 10,
    },
    {
      id: 2,
      title: "JavaScript",
      liked: false,
      likes: 20,
    },
  ]);

  const toggleLike = (id) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== id) {
          return post;
        }

        return {
          ...post,
          liked: !post.liked,
          likes: post.liked ? post.likes - 1 : post.likes + 1,
        };
      }),
    );
  };

  return (
    <div>
      {posts.map((post) => (
        <div key={post.id}>
          <h3>{post.title}</h3>

          <p>Likes: {post.likes}</p>

          <button onClick={() => toggleLike(post.id)}>
            {post.liked ? "Unlike" : "Like"}
          </button>
        </div>
      ))}
    </div>
  );
};
import { useState } from "react";
