import React, { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCards, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-cards";
import "swiper/css/navigation";
import "swiper/css/pagination";

const track = {
  name: "",
  album: {
    images: [{ url: "" }],
  },
  artists: [{ name: "" }],
};

function WebPlayback(props) {
  const [player, setPlayer] = useState(undefined);
  const [is_paused, setPaused] = useState(false);
  const [is_active, setActive] = useState(false);
  const [current_track, setTrack] = useState(track);
  const [device_id, setDeviceId] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoveredTrack, setHoveredTrack] = useState(null);
  const [userGuess, setUserGuess] = useState("");
  const [isGuessCorrect, setIsGuessCorrect] = useState(null);
  const [hasGuessed, setHasGuessed] = useState(false);
  const [collectionType, setCollectionType] = useState("saved");
  // const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  // Fetch user's tracks
  useEffect(() => {
    const fetchTracks = async (type) => {
      setLoading(true);
      try {
        let tracks = [];
        switch (type) {
          case "saved":
            const response = await fetch(
              "https://api.spotify.com/v1/me/tracks?limit=20",
              {
                headers: {
                  Authorization: `Bearer ${props.token}`,
                },
              }
            );
            if (response.ok) {
              const data = await response.json();
              tracks = data.items.map((item) => item.track);
            }
            break;
          case "recent":
            const recentResponse = await fetch(
              "https://api.spotify.com/v1/me/player/recently-played?limit=10",
              {
                headers: {
                  Authorization: `Bearer ${props.token}`,
                },
              }
            );
            if (recentResponse.ok) {
              const data = await recentResponse.json();
              tracks = data.items.map((item) => item.track);
            }
            break;
          case "top":
            const topResponse = await fetch(
              "https://api.spotify.com/v1/me/top/tracks?limit=10&time_range=short_term",
              {
                headers: {
                  Authorization: `Bearer ${props.token}`,
                },
              }
            );
            if (topResponse.ok) {
              const data = await topResponse.json();
              tracks = data.items;
            }
            break;
          case "followed":
            const followedResponse = await fetch(
              "https://api.spotify.com/v1/me/following?type=artist&limit=5",
              {
                headers: {
                  Authorization: `Bearer ${props.token}`,
                },
              }
            );
            if (followedResponse.ok) {
              const data = await followedResponse.json();
              const artists = data.artists.items;
              const trackPromises = artists.slice(0, 5).map(async (artist) => {
                const topRes = await fetch(
                  `https://api.spotify.com/v1/artists/${artist.id}/top-tracks?market=US`,
                  {
                    headers: {
                      Authorization: `Bearer ${props.token}`,
                    },
                  }
                );
                if (topRes.ok) {
                  const topData = await topRes.json();
                  return topData.tracks.slice(0, 2);
                }
                return [];
              });
              const artistTracks = await Promise.all(trackPromises);
              tracks = artistTracks.flat().slice(0, 10);
            }
            break;
          case "newReleases":
            const newRelResponse = await fetch(
              "https://api.spotify.com/v1/browse/new-releases?limit=5",
              {
                headers: {
                  Authorization: `Bearer ${props.token}`,
                },
              }
            );
            if (newRelResponse.ok) {
              const data = await newRelResponse.json();
              const albums = data.albums.items;
              const trackPromises = albums.map(async (album) => {
                const albumRes = await fetch(
                  `https://api.spotify.com/v1/albums/${album.id}/tracks?limit=2`,
                  {
                    headers: {
                      Authorization: `Bearer ${props.token}`,
                    },
                  }
                );
                if (albumRes.ok) {
                  const albumData = await albumRes.json();
                  return albumData.items;
                }
                return [];
              });
              const albumTracks = await Promise.all(trackPromises);
              tracks = albumTracks.flat().slice(0, 10);
            }
            break;
          case "featured":
            const featResponse = await fetch(
              "https://api.spotify.com/v1/browse/featured-playlists?limit=1",
              {
                headers: {
                  Authorization: `Bearer ${props.token}`,
                },
              }
            );
            if (featResponse.ok) {
              const data = await featResponse.json();
              const playlist = data.playlists.items[0];
              if (playlist) {
                const plRes = await fetch(
                  `https://api.spotify.com/v1/playlists/${playlist.id}/tracks?limit=10`,
                  {
                    headers: {
                      Authorization: `Bearer ${props.token}`,
                    },
                  }
                );
                if (plRes.ok) {
                  const plData = await plRes.json();
                  tracks = plData.items.map((item) => item.track);
                }
              }
            }
            break;
          case "recommendations":
            const recResponse = await fetch(
              "https://api.spotify.com/v1/recommendations?seed_genres=pop&limit=10",
              {
                headers: {
                  Authorization: `Bearer ${props.token}`,
                },
              }
            );
            if (recResponse.ok) {
              const data = await recResponse.json();
              tracks = data.tracks;
            }
            break;
          default:
            // default to saved
            await fetchTracks("saved");
            return;
        }
        setTracks(tracks);
      } catch (error) {
        console.error("Error fetching tracks:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTracks(collectionType);
  }, [props.token, collectionType]);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://sdk.scdn.co/spotify-player.js";
    script.async = true;

    document.body.appendChild(script);

    window.onSpotifyWebPlaybackSDKReady = () => {
      const player = new window.Spotify.Player({
        name: "Web Playback SDK",
        getOAuthToken: (cb) => {
          cb(props.token);
        },
        volume: 0.5,
      });

      setPlayer(player);

      player.addListener("ready", ({ device_id }) => {
        console.log("Ready with Device ID", device_id);
        setDeviceId(device_id);

        // Automatically transfer playback to this device
        fetch("https://api.spotify.com/v1/me/player", {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${props.token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            device_ids: [device_id],
            play: false, // Don't start playing automatically
          }),
        })
          .then(() => {
            console.log("Playback transferred to Web Player");
          })
          .catch((error) => {
            console.error("Error transferring playback:", error);
          });
      });

      player.addListener("not_ready", ({ device_id }) => {
        console.log("Device ID has gone offline", device_id);
      });

      player.addListener("player_state_changed", (state) => {
        if (!state) {
          return;
        }

        setTrack(state.track_window.current_track);
        setPaused(state.paused);

        player.getCurrentState().then((state) => {
          !state ? setActive(false) : setActive(true);
        });
      });

      player.connect();
    };
  }, [props.token]);

  const playTrack = async (trackUri) => {
    if (!device_id) {
      alert("Device not ready yet. Please wait.");
      return;
    }

    try {
      const playResponse = await fetch(
        `https://api.spotify.com/v1/me/player/play?device_id=${device_id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${props.token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            uris: [trackUri],
          }),
        }
      );

      if (!playResponse.ok) {
        throw new Error("Failed to play track");
      }
    } catch (error) {
      console.error("Error playing track:", error);
      alert("Error playing track. Please try again.");
    }
  };

  const playRandomSong = async () => {
    if (!device_id) {
      alert("Device not ready yet. Please wait.");
      return;
    }

    if (tracks.length === 0) {
      alert(
        "No saved tracks found. Please save some tracks in your Spotify library first."
      );
      return;
    }

    const randomIndex = Math.floor(Math.random() * tracks.length);
    const randomTrack = tracks[randomIndex];
    await playTrack(randomTrack.uri);
  };

  // const handlePrevious = async () => {
  //   if (!player) {
  //     console.error("Player not ready");
  //     return;
  //   }

  //   try {
  //     await player.previousTrack();
  //     console.log("Skipped to previous track");
  //   } catch (error) {
  //     console.error("Error skipping to previous track:", error);
  //   }
  // };

  // const handleNext = async () => {
  //   if (!player) {
  //     console.error("Player not ready");
  //     return;
  //   }

  //   try {
  //     await player.nextTrack();
  //     console.log("Skipped to next track");
  //   } catch (error) {
  //     console.error("Error skipping to next track:", error);
  //   }
  // };

  const handlePlayPause = async () => {
    if (!player) {
      console.error("Player not ready");
      return;
    }

    try {
      await player.togglePlay();
      console.log(`Playback ${is_paused ? "resumed" : "paused"}`);
    } catch (error) {
      console.error("Error toggling playback:", error);
    }
  };

  const handleSlideChange = (swiper) => {
    const newIndex = swiper.activeIndex;
    // setActiveSlideIndex(newIndex);

    // Reset guess state when changing tracks
    setUserGuess("");
    setIsGuessCorrect(null);
    setHasGuessed(false);

    // Automatically play the track of the currently displayed card
    if (tracks[newIndex] && device_id) {
      playTrack(tracks[newIndex].uri);
    }
  };

  const handleGuessSubmit = (e) => {
    e.preventDefault();

    if (!userGuess.trim() || !current_track.name) {
      return;
    }

    const trackNameWords = current_track.name.toLowerCase().split(/\s+/);
    const guessWords = userGuess.toLowerCase().trim().split(/\s+/);

    // Check if any word from the guess matches any word from the track name
    const isCorrect = guessWords.some((guessWord) =>
      trackNameWords.some(
        (trackWord) =>
          trackWord.includes(guessWord) || guessWord.includes(trackWord)
      )
    );

    setIsGuessCorrect(isCorrect);
    setHasGuessed(true);

    // Reset the highlight after 2 seconds if correct
    if (isCorrect) {
      setTimeout(() => {
        setIsGuessCorrect(null);
        setHasGuessed(false);
        setUserGuess("");
      }, 2000);
    }
  };

  const handleLogout = async () => {
    try {
      // Disconnect the Spotify player
      if (player) {
        player.disconnect();
      }

      // Clear token on server
      await fetch("/auth/logout", {
        method: "POST",
      });

      // Redirect to home (which will show login)
      window.location.href = "/";
    } catch (error) {
      console.error("Error during logout:", error);
      // Still redirect even if logout request fails
      window.location.href = "/";
    }
  };

  if (!is_active) {
    return (
      <>
        <button className="btn-logout" onClick={handleLogout}>
          Logout
        </button>
        <div className="container">
          <div className="main-wrapper">
            <b>
              Instance not active. Transfer your playback using your Spotify app
            </b>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <button className="btn-logout" onClick={handleLogout}>
        Logout
      </button>
      <div className="container">
        <div className="main-wrapper">
          <div className="header-section">
            <h1 className="app-title">Your Library</h1>
            <p className="app-subtitle">Swipe to explore your tracks</p>
            <select
              value={collectionType}
              onChange={(e) => setCollectionType(e.target.value)}
              className="collection-select"
            >
              <option value="saved">Saved Tracks</option>
              <option value="recent">Recently Played</option>
              <option value="top">Top Tracks</option>
              <option value="followed">Followed Artists Top</option>
              <option value="newReleases">New Releases</option>
              <option value="featured">Featured Playlist</option>
              <option value="recommendations">Recommendations</option>
            </select>
          </div>

          {loading ? (
            <div className="loading">Loading your tracks...</div>
          ) : tracks.length === 0 ? (
            <div className="no-tracks">
              <p>No tracks found in your selected collection.</p>
              <p>
                Try selecting a different collection or add some tracks to your
                Spotify library.
              </p>
            </div>
          ) : (
            <div className="swiper-container">
              <Swiper
                effect={"cards"}
                grabCursor={true}
                modules={[EffectCards, Navigation, Pagination]}
                className="mySwiper"
                cardsEffect={{
                  perSlideOffset: 8,
                  perSlideRotate: 2,
                  rotate: true,
                  slideShadows: true,
                }}
                onSlideChange={handleSlideChange}
              >
                {tracks.map((track, index) => {
                  const isCurrentlyPlaying = current_track.uri === track.uri;
                  const isHovered = hoveredTrack === track.uri;
                  const shouldBlur = isCurrentlyPlaying && !isHovered;

                  return (
                    <SwiperSlide key={index}>
                      <div
                        className="track-card"
                        onMouseEnter={() => setHoveredTrack(track.uri)}
                        onMouseLeave={() => setHoveredTrack(null)}
                      >
                        <div className="track-image-wrapper">
                          <img
                            src={track.album.images[0]?.url || ""}
                            alt={track.name}
                            className={`track-image ${
                              shouldBlur ? "blurred" : ""
                            }`}
                          />
                          <div className="play-overlay">
                            <div className="play-button">▶</div>
                          </div>
                        </div>
                        <div className="track-info">
                          <h2
                            className={`track-name ${
                              shouldBlur ? "blurred-text" : ""
                            }`}
                          >
                            {track.name}
                          </h2>
                          <p
                            className={`track-artist ${
                              shouldBlur ? "blurred-text" : ""
                            }`}
                          >
                            {track.artists
                              .map((artist) => artist.name)
                              .join(", ")}
                          </p>
                          <p
                            className={`track-album ${
                              shouldBlur ? "blurred-text" : ""
                            }`}
                          >
                            {track.album.name}
                          </p>
                        </div>
                      </div>
                    </SwiperSlide>
                  );
                })}
              </Swiper>
            </div>
          )}

          {current_track.name && (
            <div
              className={`now-playing-info ${
                hasGuessed
                  ? isGuessCorrect
                    ? "correct-guess"
                    : "wrong-guess"
                  : ""
              }`}
            >
              <div className="now-playing-badge">Now Playing</div>
              <div className="current-track-name">
                {hasGuessed && isGuessCorrect ? current_track.name : "?"}
              </div>
              <div className="current-track-artist">
                {current_track.artists[0]?.name}
              </div>
              <form onSubmit={handleGuessSubmit} className="guess-form">
                <input
                  type="text"
                  value={userGuess}
                  onChange={(e) => setUserGuess(e.target.value)}
                  placeholder="Guess the song name..."
                  className="guess-input"
                  disabled={hasGuessed && isGuessCorrect}
                />
                <button
                  type="submit"
                  className="guess-submit-btn"
                  disabled={hasGuessed && isGuessCorrect}
                >
                  Submit
                </button>
              </form>
              {hasGuessed && (
                <div
                  className={`guess-feedback ${
                    isGuessCorrect ? "correct" : "wrong"
                  }`}
                >
                  {isGuessCorrect ? "✓ Correct!" : "✗ Wrong! Try again"}
                </div>
              )}
            </div>
          )}

          <div className="controls-section">
            {/* <button
              className="control-btn prev-btn"
              onClick={handlePrevious}
              title="Previous"
              disabled={!player}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
              </svg>
            </button> */}

            <button
              className="control-btn play-pause-btn"
              onClick={handlePlayPause}
              disabled={!player}
            >
              {is_paused ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M6 4h4v16H6zm8 0h4v16h-4z" />
                </svg>
              )}
            </button>

            {/* <button
              className="control-btn next-btn"
              onClick={handleNext}
              title="Next"
              disabled={!player}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M6 18V6l8.5 6zm10-12v12h2V6z" />
              </svg>
            </button> */}

            <button
              className="control-btn random-btn"
              onClick={playRandomSong}
              title="Play Random"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default WebPlayback;
