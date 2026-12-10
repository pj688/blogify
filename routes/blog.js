// Handles blog-related routes such as creating blogs, uploading cover images, 
// viewing blogs, adding comments, and deleting blogs.

const { Router } = require("express");
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const Blog = require('../models/blog');
const Comment = require('../models/comment');
const { requireAuth } = require('../middlewares/authentication');

const router = Router();

// Configure storage settings for uploaded files
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.resolve(`./public/uploads/`));
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        const ext = path.extname(file.originalname);
        const fileName = `${uniqueSuffix}${ext}`;
        cb(null, fileName);
    },
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

// Route to display the Add New Blog page (protected)
router.get('/add-new', requireAuth, (req, res) => {
    return res.render('addBlog', {
        user: req.user,
    });
});

// Route to display a specific blog and its comments
router.get('/:id', async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id).populate('createdBy');
        if (!blog) {
            return res.redirect('/');
        }
        const comments = await Comment.find({ blogId: req.params.id })
            .populate('createdBy')
            .sort({ createdAt: -1 });

        return res.render('blog', {
            user: req.user,
            blog,
            comments,
        });
    } catch (err) {
        return res.redirect('/');
    }
});

// Route to add a new comment (protected)
router.post('/comment/:blogId', requireAuth, async (req, res) => {
    const content = req.body.content ? req.body.content.trim() : '';
    if (!content) {
        return res.redirect(`/blog/${req.params.blogId}`);
    }

    try {
        await Comment.create({
            content,
            blogId: req.params.blogId,
            createdBy: req.user._id,
        });
    } catch (err) {
        console.error("Error creating comment:", err);
    }
    return res.redirect(`/blog/${req.params.blogId}`);
});

// Route to delete a comment (protected)
router.post('/comment/delete/:id', requireAuth, async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);
        if (!comment) {
            return res.redirect('back');
        }

        const blog = await Blog.findById(comment.blogId);

        // Allow deletion if user is comment author, blog owner, or ADMIN
        const isCommentAuthor = comment.createdBy.toString() === req.user._id;
        const isBlogAuthor = blog && blog.createdBy.toString() === req.user._id;
        const isAdmin = req.user.role === 'ADMIN';

        if (isCommentAuthor || isBlogAuthor || isAdmin) {
            await Comment.findByIdAndDelete(req.params.id);
        }

        return res.redirect(`/blog/${comment.blogId}`);
    } catch (err) {
        return res.redirect('/');
    }
});

// Route to create a new blog (protected)
router.post('/', requireAuth, upload.single('coverImage'), async (req, res) => {
    const { title, body } = req.body;

    if (!title || !body) {
        return res.render('addBlog', {
            user: req.user,
            error: "Title and Body are required.",
        });
    }

    // Fallback to default placeholder if no cover image was provided
    const coverImageURL = req.file ? `/uploads/${req.file.filename}` : '/images/images.png';

    try {
        const blog = await Blog.create({
            body,
            title,
            createdBy: req.user._id,
            coverImageURL,
        });
        return res.redirect(`/blog/${blog._id}`);
    } catch (err) {
        console.error("Error creating blog:", err);
        return res.render('addBlog', {
            user: req.user,
            error: "Failed to create blog. Please try again.",
        });
    }
});

// Route to delete a blog (protected)
router.post('/delete/:id', requireAuth, async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) {
            return res.redirect('/');
        }

        const isAuthor = blog.createdBy.toString() === req.user._id;
        const isAdmin = req.user.role === 'ADMIN';

        if (!isAuthor && !isAdmin) {
            return res.redirect(`/blog/${blog._id}`);
        }

        // Delete uploaded file from storage if present
        if (blog.coverImageURL && blog.coverImageURL.startsWith('/uploads/')) {
            const filePath = path.resolve(`./public${blog.coverImageURL}`);
            if (fs.existsSync(filePath)) {
                fs.unlink(filePath, (err) => {
                    if (err) console.error("Error deleting image file:", err);
                });
            }
        }

        await Comment.deleteMany({ blogId: blog._id });
        await Blog.findByIdAndDelete(blog._id);

        return res.redirect('/');
    } catch (err) {
        console.error("Error deleting blog:", err);
        return res.redirect('/');
    }
});

module.exports = router;
