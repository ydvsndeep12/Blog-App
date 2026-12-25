import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import { Blog } from "../models/blog.model.js";

const allowedFormats = ["image/jpeg", "image/png", "image/webp"];

// Wraps each controller so errors don't crash the request
const handle = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server error" });
  }
};

const uploadImage = async (file) => {
  const result = await cloudinary.uploader.upload(file.tempFilePath);
  return { public_id: result.public_id, url: result.secure_url };
};

const removeImage = async (publicId) => {
  if (!publicId) return;
  await cloudinary.uploader.destroy(publicId).catch((err) => console.log(err));
};

export const createBlog = handle(async (req, res) => {
  const blogImage = req.files?.blogImage;
  if (!blogImage) {
    return res.status(400).json({ message: "Blog Image is required" });
  }
  if (!allowedFormats.includes(blogImage.mimetype)) {
    return res.status(400).json({ message: "Only jpg, png and webp are allowed" });
  }

  const { title, category, about } = req.body;
  if (!title || !category || !about) {
    return res.status(400).json({ message: "title, category & about are required fields" });
  }

  const blog = await Blog.create({
    title,
    category,
    about,
    adminName: req.user?.name,
    adminPhoto: req.user?.photo?.url,
    createdBy: req.user?._id,
    blogImage: await uploadImage(blogImage),
  });

  res.status(201).json({ message: "Blog created successfully", blog });
});

export const deleteBlog = handle(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid Blog id" });
  }

  const blog = await Blog.findById(id);
  if (!blog) {
    return res.status(404).json({ message: "Blog not found" });
  }

  await blog.deleteOne();
  await removeImage(blog.blogImage?.public_id);
  res.status(200).json({ message: "Blog deleted successfully" });
});

export const getAllBlogs = handle(async (req, res) => {
  const allBlogs = await Blog.find();
  res.status(200).json(allBlogs);
});

export const getSingleBlogs = handle(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid Blog id" });
  }

  const blog = await Blog.findById(id);
  if (!blog) {
    return res.status(404).json({ message: "Blog not found" });
  }
  res.status(200).json(blog);
});

export const getMyBlogs = handle(async (req, res) => {
  const myBlogs = await Blog.find({ createdBy: req.user._id });
  res.status(200).json(myBlogs);
});

export const updateBlog = handle(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid Blog id" });
  }

  const blog = await Blog.findById(id);
  if (!blog) {
    return res.status(404).json({ message: "Blog not found" });
  }

  // Only fields with a value are changed
  const updates = {};
  for (const field of ["title", "category", "about"]) {
    const value = req.body?.[field];
    if (typeof value === "string" && value.trim() !== "") {
      updates[field] = value;
    }
  }

  const blogImage = req.files?.blogImage;
  if (blogImage) {
    if (!allowedFormats.includes(blogImage.mimetype)) {
      return res.status(400).json({ message: "Only jpg, png and webp are allowed" });
    }
    updates.blogImage = await uploadImage(blogImage);
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: "Nothing to update" });
  }

  const updatedBlog = await Blog.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (updates.blogImage) {
    await removeImage(blog.blogImage?.public_id);
  }

  res.status(200).json({ message: "Blog updated successfully", blog: updatedBlog });
});