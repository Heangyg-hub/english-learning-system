'use strict';

const { put } = require('@vercel/blob');
const env = require('../config/env');
const authService = require('../services/auth.service');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

class AuthController {
  async register(req, res, next) {
    try {
      const result = await authService.register(req.body);
      res.status(201).json(new ApiResponse(201, 'Registration successful', result));
    } catch (err) {
      next(err);
    }
  }

  async login(req, res, next) {
    try {
      const result = await authService.login(req.body);
      res.status(200).json(new ApiResponse(200, 'Login successful', result));
    } catch (err) {
      next(err);
    }
  }

  async getMe(req, res, next) {
    try {
      const user = await authService.getMe(req.user._id);
      res.status(200).json(new ApiResponse(200, 'User profile fetched', user));
    } catch (err) {
      next(err);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const updated = await authService.updateProfile(req.user._id, req.body);
      res.status(200).json(new ApiResponse(200, 'Profile updated successfully', updated));
    } catch (err) {
      next(err);
    }
  }

  async uploadAvatar(req, res, next) {
    try {
      if (!req.file) {
        throw new ApiError(400, 'Please select an image file to upload.');
      }
      if (!env.BLOB_READ_WRITE_TOKEN) {
        throw new ApiError(500, 'Blob storage token is not configured.');
      }

      const ext = (req.file.mimetype?.split('/')[1] || 'jpg').replace(/[^a-z0-9]/gi, '');
      const pathname = `avatars/${req.user._id}-${Date.now()}.${ext}`;

      const blob = await put(pathname, req.file.buffer, {
        access: 'public',
        contentType: req.file.mimetype || 'image/jpeg',
        token: env.BLOB_READ_WRITE_TOKEN,
      });

      const updated = await authService.updateProfile(req.user._id, { avatar: blob.url });
      res.status(200).json(new ApiResponse(200, 'Avatar uploaded successfully', updated));
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AuthController();

