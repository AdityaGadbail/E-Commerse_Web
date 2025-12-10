import { v2 as cloudinary } from 'cloudinary';
import productModel from '../models/productModel.js';

// Add Product
const addProduct = async (req, res) => {
    try {
        const { name, description, price, category, subCategory, sizes, bestseller } = req.body;

        const image1 = req.files.image1 && req.files.image1[0];
        const image2 = req.files.image2 && req.files.image2[0];
        const image3 = req.files.image3 && req.files.image3[0];
        const image4 = req.files.image4 && req.files.image4[0];

        const images = [image1, image2, image3, image4].filter((item) => item !== undefined);

        let imagesUrl = await Promise.all(
            images.map(async (item) => {
                let result = await cloudinary.uploader.upload(item.path, { resource_type: 'image', folder: "e-commerce" });
                return { url: result.secure_url, public_id: result.public_id };
            })
        );

        const productData = {
            name,
            description,
            category,
            price: Number(price),
            subCategory,
            bestseller: bestseller === "true" ? true : false,
            sizes: JSON.parse(sizes),
            image: imagesUrl,
            date: Date.now()
        }

        const product = new productModel(productData);
        await product.save();

        res.json({ success: true, message: "Product Added" });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// List Products
const listProducts = async (req, res) => {
    try {
        const { search, category, subCategory, minPrice, maxPrice, sort, page = 1, limit = 20 } = req.query;

        const query = {};

        if (search) {
            const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            query.$or = [
                { name: { $regex: escaped, $options: 'i' } },
                { description: { $regex: escaped, $options: 'i' } }
            ];
        }

        if (category) query.category = category;
        if (subCategory) query.subCategory = subCategory;

        const priceFilter = {};
        if (minPrice !== undefined) {
            const min = parseFloat(minPrice);
            if (!isNaN(min)) priceFilter.$gte = min;
        }
        if (maxPrice !== undefined) {
            const max = parseFloat(maxPrice);
            if (!isNaN(max)) priceFilter.$lte = max;
        }
        if (Object.keys(priceFilter).length) query.price = priceFilter;

        let productsQuery = productModel.find(query).lean();

        // sorting
        if (sort === 'low-high') productsQuery = productsQuery.sort({ price: 1 });
        else if (sort === 'high-low') productsQuery = productsQuery.sort({ price: -1 });
        else productsQuery = productsQuery.sort({ date: -1 }); // sensible default

        // pagination
        const p = Math.max(parseInt(page, 10) || 1, 1);
        const lim = Math.min(parseInt(limit, 10) || 20, 100);
        productsQuery = productsQuery.skip((p - 1) * lim).limit(lim);

        const products = await productsQuery;
        res.json({ success: true, page: p, limit: lim, products });
    } catch (err) {
        console.error(err);
        res.json({ success: false, message: err.message });
    }
}

// Remove Product
const removeProduct = async (req, res) => {
    try {
        const product = await productModel.findById(req.params.id);

        if (product && product.image && product.image.length > 0) {
            await Promise.all(product.image.map(async (img) => {
                if (img.public_id) {
                    await cloudinary.uploader.destroy(img.public_id);
                }
            }));
        }

        await productModel.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: "Product Removed" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}
// Update Product
const updateProduct = async (req, res) => {
    try {
        const { id, name, description, price, category, subCategory, sizes, bestseller } = req.body;

        const product = await productModel.findById(id);
        if (!product) {
            return res.json({ success: false, message: "Product not found" });
        }

        // Update text fields if provided
        if (name) product.name = name;
        if (description) product.description = description;
        if (price) product.price = Number(price);
        if (category) product.category = category;
        if (subCategory) product.subCategory = subCategory;
        if (bestseller !== undefined) product.bestseller = bestseller === "true" ? true : false;
        if (sizes) product.sizes = typeof sizes === 'string' ? JSON.parse(sizes) : sizes;

        // Handle Image Updates
        const imageKeys = ['image1', 'image2', 'image3', 'image4'];
        let updatedImages = [...product.image]; // Copy existing images

        for (let i = 0; i < imageKeys.length; i++) {
            const key = imageKeys[i];
            if (req.files && req.files[key] && req.files[key][0]) {
                const file = req.files[key][0];

                // Upload new image
                const result = await cloudinary.uploader.upload(file.path, { resource_type: 'image', folder: "e-commerce" });
                const newImageObj = { url: result.secure_url, public_id: result.public_id };

                // Delete old image at this index if it exists
                if (updatedImages[i] && updatedImages[i].public_id) {
                    await cloudinary.uploader.destroy(updatedImages[i].public_id);
                }

                // Update the array
                updatedImages[i] = newImageObj;
            }
        }

        product.image = updatedImages.filter(img => img !== undefined && img !== null);

        await product.save();
        res.json({ success: true, message: "Product Updated" });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// Single Product Info
const singleProduct = async (req, res) => {
    try {
        const { productId } = req.body;
        const product = await productModel.findById(productId);
        res.json({ success: true, product });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

export { listProducts, addProduct, removeProduct, updateProduct, singleProduct };
