'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import { changePassword, logout, updateDisplayName } from '../../services/auth';
import { useUserStore } from '../../lib/user';

import '../../styles/account.css';
import { useErrorStore } from '../../lib/error';

export default function AccountPage() {
  const user = useUserStore((state) => state.user);

  const { updatePhoto, updateName } = useUserStore.getState();

  const showError = useErrorStore.getState().showError;

  const pathname = usePathname();

  const [edit, setEdit] = useState(false);
  const [upImg, setUpImg] = useState(false);
  const [cngName, setCngName] = useState(false);

  const usernameRef = useRef(null);

  const curRef = useRef(null);
  const newRef = useRef(null);
  const confirmRef = useRef(null);

  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [newPass, setNewPass] = useState(false);

  const router = useRouter();

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (uploading) {
      return;
    }

    setUploading(true);
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/auth/upload-image', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        showError(data.error);
      } else {
        updatePhoto(data.photo);
      }
    } catch (err) {
      console.log(err);
    }

    setUploading(false);
  };

  const handleNameUpdate = async () => {
    if (updating) {
      return;
    }

    setUpdating(true);

    const newName = usernameRef.current.value;

    if (!newName) {
      return;
    }

    try {
      const res = await updateDisplayName(newName);
      updateName(res.name);

      res.error && showError(res.error);
    } catch (err) {
      console.log(err);
    }
    setUpdating(false);
  };

  function handleNewPass(e: React.FormEvent) {
    if (submitting) {
      return;
    }
    e.preventDefault();

    setSubmitting(true);

    const curPass = curRef.current.value;
    const newPass = newRef.current.value;
    const confirm = confirmRef.current.value;

    if (newPass !== confirm) {
      confirmRef.current.setCustomValidity(
        "Confirm new password doesn't match new password!",
      );
      confirmRef.current.reportValidity();

      return;
    }

    changePassword(curPass, newPass)
      .then(() => {
        console.log('password updated');
        setSubmitting(false);
      })
      .catch((err) => {
        curRef.current.setCustomValidity('Current password is incorrect.');
        curRef.current.reportValidity();
        console.log(err, err.code);
      });
  }

  function handleLogout() {
    logout();
    router.replace('/auth');
  }

  return (
    <>
      <div className="container-bg">
        <div className="account-card">
          {edit && (
            <p className="upload-message">
              Hover / click on current image to upload & click edit icon to
              change username
            </p>
          )}

          {/* User Profile */}
          <div className="profile-section">
            <div className="image-wrapper">
              <img
                src={user?.photoUrl || '/default-profile.jpg'}
                alt="Profile"
                className={`profile-image ${edit && upImg && 'fogg'}`}
                onMouseEnter={() => setUpImg(true)}
                onMouseLeave={() => setUpImg(false)}
              />
              <input
                id="image-upload"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
              ></input>
              {edit && (
                <label htmlFor="image-upload">
                  <i
                    className={`fa-solid fa-upload upload-icon ${upImg && 'bounce'}`}
                    onMouseEnter={() => setUpImg(true)}
                  ></i>
                </label>
              )}
            </div>

            {!edit ? (
              <h2 className="profile-name">
                {user?.username || 'Anonymous User'}
              </h2>
            ) : (
              <div className="update-username">
                {cngName ? (
                  <input
                    id="username"
                    defaultValue={user?.username}
                    type="text"
                    ref={usernameRef}
                  />
                ) : (
                  <span className="edit-username">{user?.username}</span>
                )}
                {!cngName ? (
                  <i
                    className="fa-solid fa-pencil edit-icon"
                    onClick={() => setCngName(true)}
                  ></i>
                ) : (
                  <i
                    className="fa-solid fa-circle-check edit-icon"
                    onClick={() => {
                      setCngName(false);
                      handleNameUpdate();
                    }}
                  ></i>
                )}
              </div>
            )}

            <p className="profile-email">{user?.email}</p>
          </div>

          {/* User actions */}
          <div className="account-actions">
            <button className="action-btn" onClick={() => setEdit(!edit)}>
              {!edit ? 'Edit Profile' : 'Done Edit'}
            </button>
            <Link href={`${pathname}/reviews`} className="action-btn">
              My Reviews
            </Link>
            <Link href={`${pathname}/orders`} className="action-btn">
              My Orders
            </Link>
            <button className="action-btn" onClick={() => setNewPass(true)}>
              Change Password
            </button>

            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* New password set form */}
      {newPass && <div className="new-pass-overlay"></div>}
      {newPass && (
        <form className="new-pass-form" onSubmit={handleNewPass}>
          <h3>Update Password</h3>
          <button className="box-close" onClick={() => setNewPass(false)}>
            ✕
          </button>

          <label htmlFor="current" className="">
            Current Password
          </label>
          <input
            id="current"
            type="text"
            className="form-input"
            ref={curRef}
            onInput={(e) => e.currentTarget.setCustomValidity('')}
          ></input>

          <label htmlFor="new-pass" className="" style={{ marginTop: '1rem' }}>
            New Password
          </label>
          <input
            id="new-pass"
            type="password"
            className="form-input"
            pattern="^(?=.*[A-Z])(?=.*\d).{6,}$"
            title="Atleast include an upper and lower case letter and a number"
            ref={newRef}
            onInput={(e) => e.currentTarget.setCustomValidity('')}
          ></input>

          <label htmlFor="confirm" className="" style={{ marginTop: '1rem' }}>
            Confirm New Password
          </label>
          <input
            id="confirm"
            type="password"
            className="form-input"
            pattern="^(?=.*[A-Z])(?=.*\d).{6,}$"
            title="Atleast include an upper and lower case letter and a number"
            ref={confirmRef}
            onInput={(e) => e.currentTarget.setCustomValidity('')}
          ></input>

          <button className="form-submit" type="submit">
            {submitting ? (
              <i className="fa-solid fa-spinner fa-spin"></i>
            ) : (
              'Update'
            )}
          </button>
        </form>
      )}
    </>
  );
}
// profile-images/zkkq4ycpoaenma1gzipl
