import React, { useState } from "react";
import ProfileOverlay from "./ProfileOverlay.js";
import "./Commentaires.css";

const Commentaires = ({ commentaires, user, onAddComment, onReply, onLike }) => {
  const [newComment, setNewComment] = useState("");
  const [activeReplyBox, setActiveReplyBox] = useState(null); // ID du commentaire actif pour réponse
  const [hoveredProfile, setHoveredProfile] = useState(null); // Stocke l'utilisateur survolé
  const [visibleReplies, setVisibleReplies] = useState({}); // Gérer l'affichage des réponses

  // Gestion de l'ajout d'un nouveau commentaire
  const handleAddComment = () => {
    if (!user) {
      alert("Vous devez être connecté pour ajouter un commentaire.");
      return;
    }
    if (newComment.trim() !== "") {
      onAddComment(newComment);
      setNewComment("");
    }
  };

  // Gestion du like pour un commentaire
  const handleLike = (commentId) => {
    if (!user) {
      alert("Vous devez être connecté pour liker un commentaire.");
      return;
    }
    onLike(commentId);
  };

  // Gestion de la réponse à un commentaire
  const handleReply = (commentId, replyText) => {
    if (!user) {
      alert("Vous devez être connecté pour répondre.");
      return;
    }
    if (replyText.trim() !== "") {
      onReply(commentId, replyText);
      setActiveReplyBox(null);
    }
  };

  // Toggle l'affichage des réponses pour un commentaire donné
  const toggleRepliesVisibility = (commentId) => {
    setVisibleReplies((prevState) => ({
      ...prevState,
      [commentId]: !prevState[commentId],
    }));
  };

  return (
    <div className="commentaires-container">
      <h3>Commentaires</h3>
      {/* Afficher les commentaires */}
      <ul className="commentaires-list">
        {commentaires && commentaires.length > 0 ? (
          commentaires.map((comment) => (
            <li key={comment.id} className="commentaire-item">
              <div
                className="comment-profile"
                onMouseEnter={() => setHoveredProfile(comment.user)}
                onMouseLeave={() => setHoveredProfile(null)}
              >
                <img
                  src={comment.user.avatar}
                  alt={`${comment.user.username}'s avatar`}
                  className="profile-avatar"
                />
                {hoveredProfile === comment.user && (
                  <ProfileOverlay user={comment.user} />
                )}
              </div>

              <div className="comment-content">
                <div className="comment-header">
                  <strong>{comment.user.username}</strong>
                  <span className="comment-date">{comment.date}</span>
                </div>
                <p>{comment.text}</p>
                <div className="comment-actions">
                  <button
                    className="like-btn"
                    onClick={() => handleLike(comment.id)}
                  >
                    👍 {comment.likes}
                  </button>
                  <button
                    className="reply-btn"
                    onClick={() =>
                      setActiveReplyBox(activeReplyBox === comment.id ? null : comment.id)
                    }
                  >
                    Répondre
                  </button>
                </div>
              </div>

              {/* Afficher la boîte de réponse */}
              {activeReplyBox === comment.id && (
                <div className="reply-box">
                  <textarea
                    className="reply-input"
                    placeholder="Écrivez une réponse..."
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleReply(comment.id, e.target.value);
                        e.target.value = ""; // Réinitialiser le champ
                      }
                    }}
                  />
                </div>
              )}

              {/* Afficher les réponses sous le commentaire principal */}
              {comment.replies.length > 0 && (
                <div>
                  <button
                    className="toggle-replies-btn"
                    onClick={() => toggleRepliesVisibility(comment.id)}
                  >
                    {visibleReplies[comment.id] ? "Voir moins" : "Voir plus"}
                  </button>

                  {visibleReplies[comment.id] && (
                    <ul className="replies-list">
                      {comment.replies.map((reply) => (
                        <li key={reply.id} className="reply-item">
                          <div
                            className="comment-profile"
                            onMouseEnter={() => setHoveredProfile(reply.user)}
                            onMouseLeave={() => setHoveredProfile(null)}
                          >
                            <img
                              src={reply.user.avatar}
                              alt={`${reply.user.username}'s avatar`}
                              className="profile-avatar"
                            />
                            {hoveredProfile === reply.user && (
                              <ProfileOverlay user={reply.user} />
                            )}
                          </div>

                          <div className="reply-content">
                            <strong>{reply.user.username}</strong>
                            <p>{reply.text}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </li>
          ))
        ) : (
          <p>Aucun commentaire disponible</p>
        )}
      </ul>

      {/* Ajouter un nouveau commentaire */}
      <div className="new-comment">
        <textarea
          placeholder="Ajoutez un commentaire..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
        />
        <button onClick={handleAddComment}>Publier</button>
      </div>
    </div>
  );
};

export default Commentaires;
