"use client";
import React, { useRef, useState, useEffect } from 'react';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import GifIcon from '@mui/icons-material/Gif';
import InsertEmoticonIcon from '@mui/icons-material/InsertEmoticon';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { useSession } from 'next-auth/react';
import { getPages, postToPage, verifyPost } from '../../../../lib/facebook';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { DatePicker, TimePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';

const FbPostEditor = () => {
  const editorRef = useRef(null);
  const [userProfile, setUserProfile] = useState({ linkedInId: '' });
  const [postContent, setPostContent] = useState('');
  const [hashTag, setHashTag] = useState('');
  const [loading, setLoading] = useState(false);
  const { data: session } = useSession();
  const [accessToken, setAccessToken] = useState('');
  const [isClient, setIsClient] = useState(false);
  const [mediaFile, setMediaFile] = useState(null); // State to store the media file
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [scheduledDate, setScheduledDate] = useState(dayjs());
  const [scheduledTime, setScheduledTime] = useState(dayjs());

  // Function to format selected text as bold or italic
  const formatText = (command) => {
    if (editorRef.current) {
      document.execCommand(command, false, null);
      editorRef.current.focus();
    }
  };

  // Handle post content change
  const handlePostChange = (e) => {
    setPostContent(e.target.value);
  };

  // Handle hashtag change
  const handleHashTagChange = (e) => {
    setHashTag(e.target.value);
  };

  // Handle media file change (triggered when a file is selected)
  const handleMediaChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMediaFile(file); // Store the selected file
      console.log('Selected media file:', file);
    }
  };

  // Open the schedule dialog
  const handleScheduleOpen = () => {
    setScheduleDialogOpen(true);
  };

  // Close the schedule dialog
  const handleScheduleClose = () => {
    setScheduleDialogOpen(false);
  };

  // Handle scheduling the post
  const handleSchedulePost = () => {
    const scheduledDateTime = scheduledDate
      .hour(scheduledTime.hour())
      .minute(scheduledTime.minute());

    console.log('Scheduled Date & Time:', scheduledDateTime.format());

    // Here, you can call your scheduling API or handle scheduling logic
    alert(`Post scheduled for ${scheduledDateTime.format('YYYY-MM-DD HH:mm')}`);

    setScheduleDialogOpen(false);
  };

  useEffect(() => {
    setIsClient(true);
    const params = new URLSearchParams(window.location.search);
    const token = params.get("accessToken");
    const linkedInId = params.get("linkedInId");

    if (token) {
      setAccessToken(token);
      setUserProfile({ linkedInId });
    }
  }, []);

  useEffect(() => {
    if (session) {
      console.log("Session data:", session);
    }
  }, [session?.accessToken, session?.userId]);

  // Handle post to both Facebook and LinkedIn
  const handlePost = async () => {
    if (!session || !session.accessToken || !session.userId) {
      toast.error('No account is Linked');
      return;
    }

    const fullPostContent = `${postContent}\n\n${hashTag}`;

    setLoading(true);

    try {
      // Facebook post
      const pagesData = await getPages(session.userId, session.accessToken);
      const page = pagesData.data[0];
      if (page) {
        await postToPage(page.id, page.access_token, fullPostContent);
        await verifyPost(page.id, page.access_token);
      }

      // LinkedIn post
      if (accessToken && userProfile.linkedInId) {
        await fetch('/api/post/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            accessToken,
            fullPostContent,
            linkedInId: userProfile.linkedInId,
          }),
        });
      }

      toast.success('Post successfully published!', {
        onClose: () => {
          setPostContent('');
          setHashTag('');
        },
      });

    } catch (error) {
      console.error('Error:', error);
      toast.error('Error posting to platforms.');
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePost = async () => {
    // Get content directly from the contentEditable element
    const postContentFromEditor = editorRef.current ? editorRef.current.innerHTML : '';
  
    const fullPostContent = `${postContentFromEditor}\n\n${hashTag}`;
  
    try {
      const response = await fetch('http://localhost:8000/generate-post/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          post_content: postContentFromEditor,  // Use content from the editor
          hashtags: hashTag,
        }),
      });
  
      if (response.ok) {
        const data = await response.json();
        console.log('Post generated:', data);
        toast.success('Post generated successfully!');
      } else {
        toast.error('Failed to generate post.');
      }
    } catch (error) {
      console.error('Error generating post:', error);
      toast.error('Error generating post.');
    }
  };
  
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <div className="flex flex-col bg-white p-6 shadow-md rounded-lg mr-4">
        <ToastContainer />
        <div className="flex items-center justify-between mb-4">
          <TextField
            value={hashTag}
            onChange={handleHashTagChange}
            placeholder="#HASHTAGS"
            variant="outlined"
            size="small"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  #
                </InputAdornment>
              ),
            }}
          />
        </div>
        {/* Rich Text Editor */}
        <div className="relative mb-4">
          <div
            ref={editorRef}
            contentEditable
            placeholder="Write something ..."
            className="w-full p-4 border rounded-lg h-40 resize-none overflow-y-auto"
            style={{ outline: 'none' }}
          ></div>
          {/* Formatting Buttons */}
          <div className="absolute top-2 right-2 flex space-x-2">
            <IconButton
              color="primary"
              aria-label="bold text"
              onClick={() => formatText('bold')}
            >
              <FormatBoldIcon />
            </IconButton>
            <IconButton
              color="primary"
              aria-label="italic text"
              onClick={() => formatText('italic')}
            >
              <FormatItalicIcon />
            </IconButton>
            <IconButton color="primary" aria-label="add gif">
              <GifIcon />
            </IconButton>
            <IconButton color="primary" aria-label="add emoji">
              <InsertEmoticonIcon />
            </IconButton>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div>
            {/* Trigger file input on click */}
            <input
              type="file"
              accept="image/*,video/*"
              onChange={handleMediaChange}
              style={{ display: 'none' }}
              id="fileInput"
            />
            <label htmlFor="fileInput">
              <IconButton color="primary" aria-label="add media">
                <PhotoCameraIcon />
              </IconButton>
            </label>

            <IconButton color="primary" aria-label="add video">
              <VideoLibraryIcon />
            </IconButton>

            <IconButton color="primary" aria-label="add location">
              <LocationOnIcon />
            </IconButton>
          </div>

          <div className="flex space-x-2">
            {/* Generate Button */}
            <Button
              variant="contained"
              color="success"
              onClick={handleGeneratePost}
            >
              Generate
            </Button>

            {/* Schedule Button */}
            <Button
              variant="contained"
              color="primary"
              onClick={handleScheduleOpen}
            >
              Schedule Post
            </Button>

            {/* Post Button */}
            <Button
              variant="contained"
              color="primary"
              disabled={loading}
              onClick={handlePost}
            >
              {loading ? 'Posting...' : 'Post'}
            </Button>
          </div>
        </div>
      </div>

      {/* Schedule Dialog */}
      <Dialog open={scheduleDialogOpen} onClose={handleScheduleClose}>
        <DialogTitle>Schedule Post</DialogTitle>
        <DialogContent>
          <div>
            <DatePicker
              label="Select Date"
              value={scheduledDate}
              onChange={setScheduledDate}
              renderInput={(params) => <TextField {...params} />}
            />
          </div>
          <div>
            <TimePicker
              label="Select Time"
              value={scheduledTime}
              onChange={setScheduledTime}
              renderInput={(params) => <TextField {...params} />}
            />
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleScheduleClose} color="primary">
            Cancel
          </Button>
          <Button onClick={handleSchedulePost} color="primary">
            Schedule
          </Button>
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
};

export default FbPostEditor;
