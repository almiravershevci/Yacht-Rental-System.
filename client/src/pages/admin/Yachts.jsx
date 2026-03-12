import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import fleet1 from "../../assets/pictures/homePage/ocean_dream.webp";
import fleet2 from "../../assets/pictures/homePage/sea_breeze.webp";
import fleet3 from "../../assets/pictures/homePage/aqua_horizon.webp";
import fleet4 from "../../assets/pictures/aboutUs/yacht3.jpg";
import {
    Ship,
    Users,
    DollarSign,
    Plus,
    Pencil,
    Trash2,
    X,
} from "lucide-react";
import AdminLayout from "../../layouts/AdminLayout";
import { yachtService } from "../../services/yachtService";


/* ================= MOCK DATA (YACHT TYPES = ROOM TYPES) ================= */

const initialYachtTypes = [
    {
        id: "ocean-dream",
        name: "Ocean Dream",
        price: 150, // ✅ $150 / day (matches fleet page)
        capacity: 6, // ✅ matches icon
        location: "monaco",
        description:
            "Experience ultimate comfort and elegance aboard the Ocean Dream. Designed for luxury voyages, premium amenities, and unforgettable moments at sea.",
        image: fleet1,
        features: [
            "Wi-Fi",
            "TV",
            "Catering available",
            "Premium crew",
        ],
        yachts: [
            {
                id: "OD-001",
                name: "Ocean Dream I",
                status: "AVAILABLE",
            },
            {
                id: "OD-002",
                name: "Ocean Dream II",
                status: "OCCUPIED",
            },
            {
                id: "OD-003",
                name: "Ocean Dream III",
                status: "AVAILABLE",
            },
        ],
    },

    {
        id: "sea-breeze",
        name: "Sea Breeze",
        price: 180,
        capacity: 8,
        location: "greece",
        description: "Experience ultimate comfort and elegance aboard the Sea Breeze.Designed for luxury voyages, premium amenities, and unforgettable moments at sea.",
        image: fleet2,
        features: ["Wi-Fi", "Sun Deck"],
        yachts: [
            {
                id: "SB-001",
                name: "Sea Breeze I",
                status: "AVAILABLE",
            },
            {
                id: "SB-002",
                name: "Sea Breeze II",
                status: "AVAILABLE",
            },
            {
                id: "SB-003",
                name: "Sea Breeze III",
                status: "OCCUPIED",
            },
        ],
    },

    {
        id: "aqua-horizon",
        name: "Aqua Horizon",
        price: 280,
        capacity: 12,
        location: "monaco",
        description: "Experience ultimate comfort and elegance aboard the Aqua Horizon.Designed for luxury voyages, premium amenities, and unforgettable moments at sea.",
        image: fleet3,
        features: ["Crew", "Bar"],
        yachts: [
            {
                id: "AH-001",
                name: "Aqua Horizon I",
                status: "AVAILABLE",
            },
            {
                id: "AH-002",
                name: "Aqua Horizon II",
                status: "AVAILABLE",
            },
        ],
    },

    {
        id: "blue-majesty",
        name: "Blue Majesty",
        price: 420,
        capacity: 18,
        location: "croatia",
        description: "Experience ultimate comfort and elegance aboard the Blue Majesty.Designed for luxury voyages, premium amenities, and unforgettable moments at sea.",
        image: fleet4,
        features: ["Crew", "Catering",],
        yachts: [
            {
                id: "BM-001",
                name: "Blue Majesty I",
                status: "OCCUPIED",
            },
            {
                id: "BM-002",
                name: "Blue Majesty II",
                status: "AVAILABLE",
            },
            {
                id: "BM-003",
                name: "Blue Majesty III",
                status: "AVAILABLE",
            },
        ],
    },
];


/* ================= COMPONENT ================= */

const Yachts = () => {
    const [yachts, setYachts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selected, setSelected] = useState(null);

    const [modal, setModal] = useState(null); // "create-model" | "edit-model" | "add-variant" | "edit-variant"
    const [form, setForm] = useState({});
    const [errors, setErrors] = useState({});
    const [yachtToDelete, setYachtToDelete] = useState(null);
    const [modelToDelete, setModelToDelete] = useState(null);
    const [variantToEdit, setVariantToEdit] = useState(null);
    const [successMessage, setSuccessMessage] = useState("");

    useEffect(() => {
        fetchYachts();
    }, []);

    const fetchYachts = async () => {
        try {
            setLoading(true);
            setError("");
            // Fetch yacht models (one per modelName) - they already have availability stats
            const models = await yachtService.getYachtModels();
            const modelList = Array.isArray(models) ? models : (models.yachts || models.data || []);
            
            // Transform models to match the component's expected structure
            const transformedModels = await Promise.all(
                modelList.map(async (model) => {
                    // Fetch variants for this model to show in "yachts in this category"
                    let variants = [];
                    try {
                        const variantsData = await yachtService.getYachtsByModel(model.modelName || model.name);
                        variants = Array.isArray(variantsData) ? variantsData : (variantsData.yachts || variantsData.data || []);
                    } catch (err) {
                        console.warn(`Failed to fetch variants for model ${model.modelName}:`, err);
                    }

                    // Use availability from API if available, otherwise calculate
                    const availability = model.availability || { total: variants.length, available: 0, occupied: 0 };
                    
                    return {
                        id: model.id.toString(),
                        name: model.modelName || model.name,
                        modelName: model.modelName || model.name,
                        price: model.price,
                        capacity: model.capacity,
                        location: model.location,
                        description: model.description || "",
                        image: model.imageUrl || fleet1,
                        features: model.features || ["Wi-Fi", "TV"],
                        type: model.type || "MOTOR",
                        availability, // { total, available, occupied }
                        yachts: variants.map(v => ({
                            id: v.id.toString(),
                            name: v.name,
                            status: v.status || "AVAILABLE",
                        })),
                    };
                })
            );

            setYachts(transformedModels);
        } catch (err) {
            setError(err.response?.data?.error || err.message || "Failed to load yachts.");
            console.error("Error fetching yachts:", err);
        } finally {
            setLoading(false);
        }
    };

    // When a model is selected, fetch its variants
    const handleModelSelect = async (model) => {
        setSelected(model);
        try {
            // Fetch fresh variants for this model
            const variantsData = await yachtService.getYachtsByModel(model.modelName || model.name);
            const variants = Array.isArray(variantsData) ? variantsData : (variantsData.yachts || variantsData.data || []);
            
            // Update availability stats
            const availability = await yachtService.getModelAvailability(model.modelName || model.name);
            
            // Update selected model with fresh data
            setSelected({
                ...model,
                yachts: variants.map(v => ({
                    id: v.id.toString(),
                    name: v.name,
                    status: v.status || "AVAILABLE",
                })),
                availability,
            });
        } catch (err) {
            console.error("Error fetching model variants:", err);
        }
    };

    const InputBlock = ({ label, error, children }) => {
        return (
            <div>
                <label className="text-xs text-gray-400">{label}</label>

                <div
                    className={`mt-1 rounded-xl transition
          ${error ? "ring-1 ring-red-500" : "ring-1 ring-white/10"}
          focus-within:ring-yellow-500`}
                >
                    {children}
                </div>

                {error && (
                    <p className="mt-1 text-xs text-red-400">
                        {error}
                    </p>
                )}
            </div>
        );
    };



    /* ================= HELPERS ================= */

    const occupiedCount = (type) =>
        type.yachts.filter((y) => y.status === "OCCUPIED").length;



    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setForm((prev) => ({
            ...prev,
            image: file,
            imagePreview: URL.createObjectURL(file),
        }));
    };

    const validateAddYachtForm = () => {
        const newErrors = {};

        if (!form.name || form.name.trim().length < 3) {
            newErrors.name = "Yacht name must be at least 3 characters";
        }

        if (!form.price || Number(form.price) <= 0) {
            newErrors.price = "Price must be greater than 0";
        }

        if (!form.capacity || Number(form.capacity) < 1) {
            newErrors.capacity = "Capacity must be at least 1";
        }
        if (!form.location || form.location.trim().length < 2) {
            newErrors.location = "Location is required";
        }

        if (!form.features || form.features.split(",").filter(f => f.trim()).length === 0) {
            newErrors.features = "Enter at least one feature";
        }

        if (!form.description || form.description.trim().length < 10) {
            newErrors.description = "Description must be at least 10 characters";
        }

        if (!form.image) {
            newErrors.image = "Yacht image is required";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validateEditTypeForm = () => {
        const newErrors = {};

        if (!form.price || Number(form.price) <= 0) {
            newErrors.price = "Price must be greater than 0";
        }

        if (!form.capacity || Number(form.capacity) < 1) {
            newErrors.capacity = "Capacity must be at least 1";
        }

        if (!form.description || form.description.trim().length < 10) {
            newErrors.description = "Description must be at least 10 characters";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    /* ================= OPEN MODALS ================= */

    const openCreateModel = () => {
        setForm({
            name: "",
            modelName: "",
            price: "",
            capacity: "",
            location: "",
            type: "MOTOR",
            description: "",
            image: null,
            imagePreview: null,
        });
        setErrors({});
        setSelected(null); // Clear selection when creating new model
        setModal("create-model");
    };

    const openEditModel = () => {
        if (!selected) return;
        setForm({
            name: selected.name,
            modelName: selected.modelName || selected.name,
            price: selected.price,
            capacity: selected.capacity,
            location: selected.location,
            type: selected.type || "MOTOR",
            description: selected.description || "",
            image: null,
            imagePreview: selected.image, // Use existing image as preview
        });
        setErrors({});
        setModal("edit-model");
    };

    const openAddVariant = () => {
        if (!selected) return;
        setForm({
            name: "", // Will be auto-generated if not provided
            modelName: selected.modelName || selected.name,
            price: selected.price, // Inherit from model
            capacity: selected.capacity, // Inherit from model
            location: selected.location, // Inherit from model
            type: selected.type || "MOTOR",
            description: selected.description || "", // Inherit from model
            image: null,
            imagePreview: null, // Variants can use same image or have their own
        });
        setErrors({});
        setModal("add-variant");
    };

    const openEditVariant = (variant) => {
        setVariantToEdit(variant);
        // Find full variant data from selected.yachts
        const fullVariant = selected?.yachts?.find(y => y.id === variant.id);
        if (!fullVariant) return;

        // Fetch full yacht details to get all fields
        yachtService.getYachtById(variant.id).then(yacht => {
            setForm({
                name: yacht.name,
                modelName: yacht.modelName || selected.modelName,
                price: yacht.price,
                capacity: yacht.capacity,
                location: yacht.location,
                type: yacht.type || "MOTOR",
                description: yacht.description || "",
                status: yacht.status || "AVAILABLE",
                image: null,
                imagePreview: yacht.imageUrl || null,
            });
            setErrors({});
            setModal("edit-variant");
        }).catch(err => {
            console.error("Error fetching variant details:", err);
            alert("Failed to load variant details");
        });
    };



    /* ================= CRUD ACTIONS ================= */

    // CREATE NEW YACHT MODEL (new kind of yacht)
    const createModel = async () => {
        if (!validateAddYachtForm() || !form.modelName) {
            setErrors({ general: "Model name is required" });
            return;
        }

        try {
            const yachtData = {
                name: form.name || form.modelName, // Use modelName as name if name not provided
                modelName: form.modelName,
                price: Number(form.price),
                capacity: Number(form.capacity),
                location: form.location,
                type: form.type || "MOTOR",
                description: form.description,
                status: "AVAILABLE",
                isMainModel: true, // This is the main model
            };

            // Add image if provided
            if (form.image instanceof File) {
                yachtData.image = form.image;
            } else if (form.imagePreview) {
                yachtData.imageUrl = form.imagePreview;
            }

            await yachtService.createYachtModel(yachtData);
            await fetchYachts(); // Refresh yachts
            setErrors({});
            setModal(null);
            setSuccessMessage(`Yacht model "${form.modelName}" created successfully`);
            setTimeout(() => setSuccessMessage(""), 3000);
        } catch (err) {
            console.error("Error creating model:", err);
            setErrors({ general: err.response?.data?.error || err.message || "Failed to create yacht model." });
        }
    };

    // EDIT YACHT MODEL (update main model yacht - affects all variants' shared properties)
    const saveModelChanges = async () => {
        if (!validateEditTypeForm() || !selected) {
            return;
        }

        try {
            // Update the main model yacht (the one with isMainModel = true)
            // Find the main model yacht ID
            const mainModelYacht = await yachtService.getYachtById(selected.id);
            
            const updateData = {
                price: Number(form.price),
                capacity: Number(form.capacity),
                description: form.description,
                location: form.location || selected.location,
                type: form.type || selected.type || "MOTOR",
            };

            // Add image if provided (File object for upload)
            if (form.image instanceof File) {
                updateData.image = form.image;
            } else if (form.imagePreview && form.imagePreview !== selected.image) {
                // If imagePreview is a URL (Cloudinary), use it
                updateData.imageUrl = form.imagePreview;
            }

            await yachtService.updateYacht(selected.id, updateData);
            
            // Optionally update all variants' shared properties (price, capacity, description)
            // This depends on business logic - should all variants share these or be independent?
            // For now, only update the main model
            
            await fetchYachts(); // Refresh yachts
            setErrors({});
            setModal(null);
            setSuccessMessage("Yacht model updated successfully");
            setTimeout(() => setSuccessMessage(""), 3000);
        } catch (err) {
            setErrors({ general: err.response?.data?.error || err.message || "Failed to update yacht model." });
        }
    };

    // ADD NEW YACHT VARIANT (additional instance of existing model)
    const addVariant = async () => {
        if (!selected) {
            setErrors({ general: "Please select a yacht model first" });
            return;
        }

        // Variant validation is less strict - name is optional (auto-generated)
        const variantErrors = {};
        if (form.price && Number(form.price) <= 0) {
            variantErrors.price = "Price must be greater than 0";
        }
        if (form.capacity && Number(form.capacity) < 1) {
            variantErrors.capacity = "Capacity must be at least 1";
        }
        if (variantErrors.price || variantErrors.capacity) {
            setErrors(variantErrors);
            return;
        }

        try {
            const variantData = {
                modelName: form.modelName || selected.modelName || selected.name,
                name: form.name || undefined, // Auto-generated if not provided
                price: Number(form.price) || Number(selected.price),
                capacity: Number(form.capacity) || Number(selected.capacity),
                location: form.location || selected.location,
                type: form.type || selected.type || "MOTOR",
                description: form.description || selected.description || "",
                status: form.status || "AVAILABLE",
            };

            // Add image if provided (variants can share model image or have their own)
            if (form.image instanceof File) {
                variantData.image = form.image;
            } else if (form.imagePreview) {
                variantData.imageUrl = form.imagePreview;
            } else {
                // Use model's image if no variant image provided
                variantData.imageUrl = selected.image;
            }

            await yachtService.createYachtVariant(variantData);
            await fetchYachts(); // Refresh yachts
            // Refresh selected model to show new variant
            if (selected) {
                await handleModelSelect(selected);
            }
            setErrors({});
            setModal(null);
            setSuccessMessage(`Yacht variant added successfully`);
            setTimeout(() => setSuccessMessage(""), 3000);
        } catch (err) {
            console.error("Error adding variant:", err);
            setErrors({ general: err.response?.data?.error || err.message || "Failed to add yacht variant." });
        }
    };

    // EDIT YACHT VARIANT (individual yacht instance)
    const saveVariantChanges = async () => {
        if (!variantToEdit || !validateEditTypeForm()) {
            return;
        }

        try {
            const updateData = {
                name: form.name,
                price: Number(form.price),
                capacity: Number(form.capacity),
                location: form.location,
                type: form.type || "MOTOR",
                description: form.description,
                status: form.status || "AVAILABLE",
            };

            // Add image if provided
            if (form.image instanceof File) {
                updateData.image = form.image;
            } else if (form.imagePreview && form.imagePreview !== variantToEdit.image) {
                updateData.imageUrl = form.imagePreview;
            }

            await yachtService.updateYacht(variantToEdit.id, updateData);
            await fetchYachts(); // Refresh yachts
            // Refresh selected model
            if (selected) {
                await handleModelSelect(selected);
            }
            setErrors({});
            setModal(null);
            setVariantToEdit(null);
            setSuccessMessage("Yacht variant updated successfully");
            setTimeout(() => setSuccessMessage(""), 3000);
        } catch (err) {
            setErrors({ general: err.response?.data?.error || err.message || "Failed to update yacht variant." });
        }
    };








    // DELETE YACHT VARIANT (individual yacht instance)
    const confirmDeleteVariant = async () => {
        if (!yachtToDelete) return;

        // Safety check
        if (yachtToDelete.status === "OCCUPIED" || yachtToDelete.status === "RENTED") {
            alert("Cannot delete an occupied yacht.");
            setYachtToDelete(null);
            return;
        }

        try {
            await yachtService.deleteYacht(yachtToDelete.id);
            await fetchYachts(); // Refresh yachts
            // Refresh selected model if it was affected
            if (selected) {
                await handleModelSelect(selected);
            }
            setSuccessMessage(`Yacht "${yachtToDelete.name || yachtToDelete.id}" deleted successfully`);
            setYachtToDelete(null);
            setTimeout(() => setSuccessMessage(""), 2500);
        } catch (err) {
            alert(err.response?.data?.error || err.message || "Failed to delete yacht.");
            setYachtToDelete(null);
        }
    };

    // DELETE ENTIRE YACHT MODEL (all variants)
    const confirmDeleteModel = async () => {
        if (!modelToDelete) return;

        const confirmed = window.confirm(
            `Are you sure you want to delete the entire "${modelToDelete}" model and all its variants? This action cannot be undone.`
        );

        if (!confirmed) {
            setModelToDelete(null);
            return;
        }

        try {
            await yachtService.deleteYachtModel(modelToDelete);
            await fetchYachts(); // Refresh yachts
            setSelected(null); // Clear selection
            setSuccessMessage(`Yacht model "${modelToDelete}" and all variants deleted successfully`);
            setModelToDelete(null);
            setTimeout(() => setSuccessMessage(""), 3000);
        } catch (err) {
            alert(err.response?.data?.error || err.message || "Failed to delete yacht model.");
            setModelToDelete(null);
        }
    };


    /* ================= UI ================= */

    return (

        <AdminLayout>
            <AnimatePresence>
                {successMessage && (
                    <motion.div
                        className="fixed inset-0 z-[70] flex items-center justify-center
                       bg-black/50 backdrop-blur-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            initial={{ scale: 0.92, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.92, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="w-[420px] rounded-2xl
                           bg-gradient-to-b from-[#0b1220] to-[#0f172a]
                           border border-green-500/30
                           shadow-2xl px-8 py-7 text-center"
                        >
                            {/* ICON */}
                            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center
                                rounded-full bg-green-500/20">
                                <Trash2 className="text-green-400" size={26} />
                            </div>

                            {/* TITLE */}
                            <h3 className="text-lg font-semibold text-white">
                                Yacht Deleted
                            </h3>

                            {/* MESSAGE */}
                            <p className="mt-2 text-sm text-gray-400">
                                {successMessage}
                            </p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            <div className="flex gap-6 mt-6">

                {error && (
                    <div className="mb-6 bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl text-sm">
                        {error}
                    </div>
                )}

                {loading && yachts.length === 0 && (
                    <div className="text-center py-20">
                        <p className="text-gray-400">Loading yachts...</p>
                    </div>
                )}

                {/* ================= CREATE NEW MODEL BUTTON ================= */}
                <div className="mb-6 flex justify-end">
                    <button
                        onClick={openCreateModel}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 transition shadow-lg shadow-blue-500/30"
                    >
                        <Plus size={20} />
                        <span className="font-semibold">Create New Yacht Model</span>
                    </button>
                </div>

                {/* ================= LEFT: YACHT TYPES ================= */}
                <aside className="w-1/3 grid grid-cols-1 gap-4">
                    {yachts.map((t) => {
                        // Use availability from API if available
                        const occupied = t.availability?.occupied ?? occupiedCount(t);
                        const available = t.availability?.available ?? (t.yachts.length - occupied);
                        const total = t.availability?.total ?? t.yachts.length;

                        return (
                            <motion.div
                                key={t.id}
                                whileHover={{ scale: 1.03 }}
                                onClick={() => handleModelSelect(t)}
                                className={`rounded-xl overflow-hidden cursor-pointer border transition
          ${selected?.id === t.id

                                        ? "border-yellow-500 bg-yellow-500/10"
                                        : "border-white/10 bg-white/5"
                                    }`}
                            >
                                {/* IMAGE */}
                                <img
                                    src={t.image}
                                    alt={t.name}
                                    className="h-24 w-full object-cover"
                                />

                                {/* CONTENT */}
                                <div className="p-4">
                                    <h3 className="font-semibold text-lg">{t.name}</h3>

                                    <div className="mt-2 flex items-center gap-3 text-xs">
                                        <span className="text-gray-400">
                                            Total: {total}
                                        </span>

                                        <span className="text-green-400">
                                            Available: {available}
                                        </span>

                                        <span className="text-red-400">
                                            Occupied: {occupied}
                                        </span>
                                    </div>


                                </div>
                            </motion.div>
                        );
                    })}
                </aside>

                {/* ================= RIGHT: SELECTED TYPE DETAILS ================= */}
                {!selected ? (
                    /* ================= EMPTY STATE ================= */
                    <div className="flex-1 flex items-center justify-center bg-white/5 rounded-xl border border-white/10">
                        <p className="text-gray-400 text-lg">
                            Select a yacht type to view details
                        </p>
                    </div>
                ) : (
                    /* ================= SELECTED TYPE DETAILS ================= */
                    <section className="flex-1 bg-white/5 rounded-xl p-6 border border-white/10">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-semibold">{selected.name}</h2>

                            <div className="flex gap-2">
                                <button
                                    onClick={openEditModel}
                                    className="px-4 py-2 rounded-xl border border-white/10 hover:bg-white/10 transition"
                                >
                                    <Pencil size={16} className="inline mr-1" /> Edit Model
                                </button>
                                <button
                                    onClick={openAddVariant}
                                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-yellow-500 text-black hover:bg-yellow-400 transition"
                                >
                                    <Plus size={16} /> Add Variant
                                </button>
                                <button
                                    onClick={() => setModelToDelete(selected.modelName || selected.name)}
                                    className="px-4 py-2 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/20 transition"
                                    title="Delete entire model and all variants"
                                >
                                    <Trash2 size={16} className="inline mr-1" /> Delete Model
                                </button>
                            </div>
                        </div>

                        <img
                            src={selected.image}
                            alt={selected.name}
                            className="w-full h-48 object-cover rounded-xl mt-4"
                        />

                        {/* TYPE DETAILS */}
                        {/* FLEET-STYLE DETAILS */}
                        <div className="mt-6 grid grid-cols-2 gap-4 text-sm text-gray-300">

                            <div className="flex items-center gap-2">
                                <span className="text-blue-400">📶</span>
                                <span>Wi-Fi</span>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="text-blue-400">📺</span>
                                <span>TV</span>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="text-blue-400">👥</span>
                                <span>{selected.capacity} Guests</span>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="text-blue-400">📍</span>
                                <span>{selected.location}</span>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="text-blue-400">🍽</span>
                                <span>Catering available</span>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="text-blue-400">🛥</span>
                                <span>Premium crew</span>
                            </div>

                        </div>

                        <div className="mt-6 text-blue-400 text-2xl font-semibold">
                            ${selected.price} <span className="text-base text-gray-400">/ day</span>
                        </div>

                        <p className="mt-4 text-gray-400">{selected.description}</p>

                        {/* YACHTS IN THIS CATEGORY */}
                        <div className="mt-6">
                            <div className="flex justify-between items-center mb-2">
                                <h4 className="font-semibold">
                                    Yachts in this category ({selected.yachts.length})
                                </h4>
                            </div>

                            <div className="space-y-2">
                                {selected.yachts.length === 0 ? (
                                    <p className="text-gray-400 text-sm">No variants yet. Click "Add Variant" to create one.</p>
                                ) : (
                                    selected.yachts.map((y) => (
                                        <div
                                            key={y.id}
                                            className="flex justify-between items-center bg-black/20 p-3 rounded-lg hover:bg-black/30 transition"
                                        >
                                            <div className="flex-1">
                                                <span className="font-medium">{y.name || `Yacht #${y.id}`}</span>
                                            </div>
                                            <span
                                                className={`text-xs px-2 py-1 rounded-full ${y.status === "AVAILABLE"
                                                    ? "bg-green-500/20 text-green-400"
                                                    : y.status === "OCCUPIED" || y.status === "RENTED"
                                                    ? "bg-red-500/20 text-red-400"
                                                    : "bg-yellow-500/20 text-yellow-400"
                                                    }`}
                                            >
                                                {y.status}
                                            </span>
                                            <div className="flex items-center gap-2 ml-3">
                                                <button
                                                    onClick={() => openEditVariant(y)}
                                                    className="p-1.5 rounded-lg border border-white/10 hover:bg-white/10 transition"
                                                    title="Edit variant"
                                                >
                                                    <Pencil size={14} className="text-blue-400" />
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        if (y.status === "AVAILABLE") {
                                                            setYachtToDelete(y);
                                                        } else {
                                                            alert("Cannot delete an occupied yacht.");
                                                        }
                                                    }}
                                                    disabled={y.status !== "AVAILABLE"}
                                                    className={`p-1.5 rounded-lg border transition ${
                                                        y.status === "AVAILABLE"
                                                            ? "border-red-500/30 text-red-400 hover:bg-red-500/20 cursor-pointer"
                                                            : "border-red-500/10 text-red-400/30 cursor-not-allowed"
                                                    }`}
                                                    title={
                                                        y.status === "AVAILABLE"
                                                            ? "Delete variant"
                                                            : "Occupied yachts cannot be deleted"
                                                    }
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </section>
                )}

                {/* ================= MODAL ================= */}
                <AnimatePresence>
                    {modal && (
                        <motion.div
                            className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setModal(null)}
                        >
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                transition={{
                                    type: "spring",
                                    damping: 25,
                                    stiffness: 300,
                                    duration: 0.4
                                }}
                                onClick={(e) => e.stopPropagation()}
                                className="w-full max-w-[800px] max-h-[90vh] rounded-3xl
bg-gradient-to-br from-[#0a0f1e] via-[#0f172a] to-[#0a0f1e]
shadow-2xl border border-yellow-500/20 backdrop-blur-xl
flex flex-col overflow-hidden relative"
                            >
                                {/* Animated background pattern */}
                                <motion.div
                                    animate={{
                                        backgroundPosition: ["0% 0%", "100% 100%"],
                                    }}
                                    transition={{
                                        duration: 20,
                                        repeat: Infinity,
                                        repeatType: "reverse",
                                        ease: "linear",
                                    }}
                                    className="absolute inset-0 opacity-[0.03]"
                                    style={{
                                        backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
                                        backgroundSize: "40px 40px",
                                    }}
                                />

                                {/* Animated gradient border */}
                                <motion.div
                                    className="absolute inset-0 rounded-3xl opacity-0 hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                                    style={{
                                        background: "linear-gradient(90deg, transparent, rgba(234, 179, 8, 0.3), transparent)",
                                    }}
                                    animate={{
                                        backgroundPosition: ["200% 0", "-200% 0"],
                                    }}
                                    transition={{
                                        duration: 3,
                                        repeat: Infinity,
                                        ease: "linear",
                                    }}
                                />

                                {/* Header */}
                                <div className="relative z-10 flex items-center justify-between px-8 py-6 border-b border-yellow-500/20 bg-gradient-to-r from-transparent via-yellow-500/5 to-transparent">
                                    <motion.div
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.1 }}
                                    >
                                        <h3 className="text-2xl font-bold tracking-wide bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-400 bg-clip-text text-transparent">
                                            {modal === "create-model" && "Create New Yacht Model"}
                                            {modal === "edit-model" && "Edit Yacht Model"}
                                            {modal === "add-variant" && "Add Yacht Variant"}
                                            {modal === "edit-variant" && "Edit Yacht Variant"}
                                        </h3>
                                        <p className="text-xs text-gray-400 mt-1">
                                            {modal === "create-model" && "Create a new yacht model (first yacht of this kind)"}
                                            {modal === "edit-model" && "Update shared properties for this yacht model"}
                                            {modal === "add-variant" && "Add a new variant (additional yacht) to this model"}
                                            {modal === "edit-variant" && "Edit this individual yacht variant"}
                                        </p>
                                    </motion.div>

                                    <motion.button
                                        initial={{ opacity: 0, rotate: -90 }}
                                        animate={{ opacity: 1, rotate: 0 }}
                                        transition={{ delay: 0.2 }}
                                        whileHover={{ rotate: 90, scale: 1.1, backgroundColor: "rgba(255, 255, 255, 0.1)" }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => setModal(null)}
                                        className="p-2.5 rounded-xl hover:bg-white/10 transition-all duration-300 border border-white/10 hover:border-yellow-500/30"
                                    >
                                        <X size={20} className="text-gray-300" />
                                    </motion.button>
                                </div>

                                {(modal === "edit-model" || modal === "create-model") && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.2 }}
                                        className="relative z-10 flex-1 overflow-y-auto px-8 py-6 space-y-6"
                                    >
                                        {modal === "create-model" && (
                                            <>
                                                {/* Model Name Input (for create only) */}
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-300 mb-2.5 flex items-center gap-2">
                                                        <Ship size={16} className="text-yellow-400" />
                                                        Model Name (e.g., "Ocean Dream")
                                                    </label>
                                                    <div className={`relative rounded-xl transition-all duration-300 ${errors.modelName ? "ring-2 ring-red-500/50" : "ring-1 ring-yellow-500/20"
                                                        } focus-within:ring-2 focus-within:ring-yellow-500/50`}>
                                                        <input
                                                            type="text"
                                                            className="w-full rounded-xl bg-black/40 backdrop-blur-sm px-5 py-3.5 text-white
                                                            border border-white/10
                                                            focus:border-yellow-500/50 focus:bg-black/60
                                                            placeholder:text-gray-500 outline-none transition-all duration-300"
                                                            placeholder="Enter model name (e.g., Ocean Dream)"
                                                            value={form.modelName || ""}
                                                            onChange={(e) => {
                                                                setForm({ ...form, modelName: e.target.value, name: e.target.value || form.name });
                                                                if (errors.modelName) {
                                                                    setErrors({ ...errors, modelName: "" });
                                                                }
                                                            }}
                                                        />
                                                    </div>
                                                    {errors.modelName && (
                                                        <motion.p
                                                            initial={{ opacity: 0, y: -5 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            className="mt-2 text-xs text-red-400 flex items-center gap-1"
                                                        >
                                                            {errors.modelName}
                                                        </motion.p>
                                                    )}
                                                </div>

                                                {/* Yacht Name Input (for create only) */}
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-300 mb-2.5 flex items-center gap-2">
                                                        <Ship size={16} className="text-yellow-400" />
                                                        Yacht Name (optional, defaults to model name)
                                                    </label>
                                                    <div className={`relative rounded-xl transition-all duration-300 ${errors.name ? "ring-2 ring-red-500/50" : "ring-1 ring-yellow-500/20"
                                                        } focus-within:ring-2 focus-within:ring-yellow-500/50`}>
                                                        <input
                                                            type="text"
                                                            className="w-full rounded-xl bg-black/40 backdrop-blur-sm px-5 py-3.5 text-white
                                                            border border-white/10
                                                            focus:border-yellow-500/50 focus:bg-black/60
                                                            placeholder:text-gray-500 outline-none transition-all duration-300"
                                                            placeholder="Enter yacht name (or leave blank to use model name)"
                                                            value={form.name || ""}
                                                            onChange={(e) => {
                                                                setForm({ ...form, name: e.target.value });
                                                                if (errors.name) {
                                                                    setErrors({ ...errors, name: "" });
                                                                }
                                                            }}
                                                        />
                                                    </div>
                                                    {errors.name && (
                                                        <motion.p
                                                            initial={{ opacity: 0, y: -5 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            className="mt-2 text-xs text-red-400 flex items-center gap-1"
                                                        >
                                                            {errors.name}
                                                        </motion.p>
                                                    )}
                                                </div>
                                            </>
                                        )}

                                        {/* Location Input (for both create and edit) */}
                                        {(modal === "create-model" || modal === "edit-model") && (
                                            <div>
                                                <label className="block text-sm font-medium text-gray-300 mb-2.5 flex items-center gap-2">
                                                    <Ship size={16} className="text-yellow-400" />
                                                    Location
                                                </label>
                                                <div className={`relative rounded-xl transition-all duration-300 ${errors.location ? "ring-2 ring-red-500/50" : "ring-1 ring-yellow-500/20"
                                                    } focus-within:ring-2 focus-within:ring-yellow-500/50`}>
                                                    <input
                                                        type="text"
                                                        className="w-full rounded-xl bg-black/40 backdrop-blur-sm px-5 py-3.5 text-white
                                                        border border-white/10
                                                        focus:border-yellow-500/50 focus:bg-black/60
                                                        placeholder:text-gray-500 outline-none transition-all duration-300"
                                                        placeholder="Enter location (e.g., Monaco)"
                                                        value={form.location || ""}
                                                        onChange={(e) => {
                                                            setForm({ ...form, location: e.target.value });
                                                            if (errors.location) {
                                                                setErrors({ ...errors, location: "" });
                                                            }
                                                        }}
                                                    />
                                                </div>
                                                {errors.location && (
                                                    <motion.p
                                                        initial={{ opacity: 0, y: -5 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        className="mt-2 text-xs text-red-400 flex items-center gap-1"
                                                    >
                                                        {errors.location}
                                                    </motion.p>
                                                )}
                                            </div>
                                        )}

                                        {/* Type Select (for both create and edit) */}
                                        {(modal === "create-model" || modal === "edit-model") && (
                                            <div>
                                                <label className="block text-sm font-medium text-gray-300 mb-2.5 flex items-center gap-2">
                                                    <Ship size={16} className="text-yellow-400" />
                                                    Yacht Type
                                                </label>
                                                <div className={`relative rounded-xl transition-all duration-300 ${errors.type ? "ring-2 ring-red-500/50" : "ring-1 ring-yellow-500/20"
                                                    } focus-within:ring-2 focus-within:ring-yellow-500/50`}>
                                                    <select
                                                        className="w-full rounded-xl bg-black/40 backdrop-blur-sm px-5 py-3.5 text-white
                                                        border border-white/10
                                                        focus:border-yellow-500/50 focus:bg-black/60
                                                        outline-none transition-all duration-300"
                                                        value={form.type || "MOTOR"}
                                                        onChange={(e) => {
                                                            setForm({ ...form, type: e.target.value });
                                                            if (errors.type) {
                                                                setErrors({ ...errors, type: "" });
                                                            }
                                                        }}
                                                    >
                                                        <option value="MOTOR">Motor</option>
                                                        <option value="SAILING">Sailing</option>
                                                        <option value="LUXURY">Luxury</option>
                                                        <option value="CATAMARAN">Catamaran</option>
                                                    </select>
                                                </div>
                                                {errors.type && (
                                                    <motion.p
                                                        initial={{ opacity: 0, y: -5 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        className="mt-2 text-xs text-red-400 flex items-center gap-1"
                                                    >
                                                        {errors.type}
                                                    </motion.p>
                                                )}
                                            </div>
                                        )}

                                        {/* Price Input */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-2.5 flex items-center gap-2">
                                                <DollarSign size={16} className="text-yellow-400" />
                                                Price per Day ($)
                                            </label>
                                            <div className={`relative rounded-xl transition-all duration-300 ${errors.price ? "ring-2 ring-red-500/50" : "ring-1 ring-yellow-500/20"
                                                } focus-within:ring-2 focus-within:ring-yellow-500/50`}>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    className="w-full rounded-xl bg-black/40 backdrop-blur-sm px-5 py-3.5 text-white
                                                    border border-white/10
                                                    focus:border-yellow-500/50 focus:bg-black/60
                                                    placeholder:text-gray-500 outline-none transition-all duration-300"
                                                    placeholder="Enter price per day"
                                                    value={form.price}
                                                    onChange={(e) => {
                                                        setForm({ ...form, price: e.target.value });
                                                        if (errors.price) {
                                                            setErrors({ ...errors, price: "" });
                                                        }
                                                    }}
                                                />
                                            </div>
                                            {errors.price && (
                                                <motion.p
                                                    initial={{ opacity: 0, y: -5 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className="mt-2 text-xs text-red-400 flex items-center gap-1"
                                                >
                                                    {errors.price}
                                                </motion.p>
                                            )}
                                        </div>

                                        {/* Capacity Input */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-2.5 flex items-center gap-2">
                                                <Users size={16} className="text-yellow-400" />
                                                Capacity (Guests)
                                            </label>
                                            <div className={`relative rounded-xl transition-all duration-300 ${errors.capacity ? "ring-2 ring-red-500/50" : "ring-1 ring-yellow-500/20"
                                                } focus-within:ring-2 focus-within:ring-yellow-500/50`}>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    className="w-full rounded-xl bg-black/40 backdrop-blur-sm px-5 py-3.5 text-white
                                                    border border-white/10
                                                    focus:border-yellow-500/50 focus:bg-black/60
                                                    placeholder:text-gray-500 outline-none transition-all duration-300"
                                                    placeholder="Enter maximum capacity"
                                                    value={form.capacity}
                                                    onChange={(e) => {
                                                        setForm({ ...form, capacity: e.target.value });
                                                        if (errors.capacity) {
                                                            setErrors({ ...errors, capacity: "" });
                                                        }
                                                    }}
                                                />
                                            </div>
                                            {errors.capacity && (
                                                <motion.p
                                                    initial={{ opacity: 0, y: -5 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className="mt-2 text-xs text-red-400 flex items-center gap-1"
                                                >
                                                    {errors.capacity}
                                                </motion.p>
                                            )}
                                        </div>

                                        {/* Image Upload */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-2.5 flex items-center gap-2">
                                                <Ship size={16} className="text-yellow-400" />
                                                Yacht Image
                                            </label>

                                            {!form.imagePreview ? (
                                                <motion.label
                                                    whileHover={{ scale: 1.02 }}
                                                    whileTap={{ scale: 0.98 }}
                                                    className={`mt-2 flex flex-col items-center justify-center h-40
                                                    rounded-xl border-2 border-dashed transition-all duration-300 cursor-pointer
                                                    border-yellow-500/30 bg-black/30 hover:border-yellow-500/50 hover:bg-black/40`}
                                                >
                                                    <motion.div
                                                        animate={{ y: [0, -5, 0] }}
                                                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                                        className="mb-2"
                                                    >
                                                        <Ship size={32} className="text-yellow-400/60" />
                                                    </motion.div>
                                                    <span className="text-sm text-gray-400 font-medium">
                                                        Click to upload new image
                                                    </span>
                                                    <span className="text-xs text-gray-500 mt-1">
                                                        PNG, JPG, WEBP (max 10MB)
                                                    </span>

                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        className="hidden"
                                                        onChange={(e) => {
                                                            handleImageUpload(e);
                                                        }}
                                                    />
                                                </motion.label>
                                            ) : (
                                                <div className="relative mt-2">
                                                    <img
                                                        src={form.imagePreview}
                                                        alt="Yacht preview"
                                                        className="w-full h-40 object-cover rounded-xl"
                                                    />
                                                    <button
                                                        onClick={() => setForm({ ...form, image: null, imagePreview: null })}
                                                        className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full hover:bg-red-500 transition"
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        {/* Description Textarea */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-2.5">
                                                Description
                                            </label>
                                            <div className={`relative rounded-xl transition-all duration-300 ${errors.description ? "ring-2 ring-red-500/50" : "ring-1 ring-yellow-500/20"
                                                } focus-within:ring-2 focus-within:ring-yellow-500/50`}>
                                                <textarea
                                                    rows={5}
                                                    className="w-full rounded-xl bg-black/40 backdrop-blur-sm px-5 py-3.5 text-white
                                                    border border-white/10 resize-none
                                                    focus:border-yellow-500/50 focus:bg-black/60
                                                    placeholder:text-gray-500 outline-none transition-all duration-300"
                                                    placeholder="Enter a detailed description of the yacht type..."
                                                    value={form.description}
                                                    onChange={(e) => {
                                                        setForm({ ...form, description: e.target.value });
                                                        if (errors.description) {
                                                            setErrors({ ...errors, description: "" });
                                                        }
                                                    }}
                                                />
                                            </div>
                                            {errors.description && (
                                                <motion.p
                                                    initial={{ opacity: 0, y: -5 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className="mt-2 text-xs text-red-400 flex items-center gap-1"
                                                >
                                                    {errors.description}
                                                </motion.p>
                                            )}
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex justify-end gap-4 pt-4 border-t border-white/10">
                                            <motion.button
                                                whileHover={{ scale: 1.02, backgroundColor: "rgba(255, 255, 255, 0.1)" }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={() => setModal(null)}
                                                className="px-6 py-3 rounded-xl border border-white/20
                                                text-gray-300 hover:border-white/30
                                                transition-all duration-300 font-medium backdrop-blur-sm"
                                            >
                                                Cancel
                                            </motion.button>

                                            <motion.button
                                                whileHover={{
                                                    scale: 1.02,
                                                    boxShadow: "0 10px 30px rgba(234, 179, 8, 0.4)"
                                                }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={modal === "create-model" ? createModel : saveModelChanges}
                                                className="px-8 py-3 rounded-xl bg-gradient-to-r from-yellow-500 to-yellow-400
                                                text-black font-bold shadow-lg shadow-yellow-500/30
                                                hover:from-yellow-400 hover:to-yellow-300
                                                transition-all duration-300 relative overflow-hidden group"
                                            >
                                                <span className="relative z-10 flex items-center gap-2">
                                                    {modal === "create-model" ? <Plus size={18} /> : <Pencil size={18} />}
                                                    {modal === "create-model" ? "Create Model" : "Save Changes"}
                                                </span>
                                                <motion.div
                                                    className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-yellow-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                                    initial={{ x: "-100%" }}
                                                    whileHover={{ x: "100%" }}
                                                    transition={{ duration: 0.6 }}
                                                />
                                            </motion.button>
                                        </div>
                                    </motion.div>
                                )}

                                {(modal === "add-variant" || modal === "edit-variant") && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.2 }}
                                        className="relative z-10 flex-1 overflow-y-auto px-8 py-6 space-y-6"
                                    >
                                        {/* Model Name Info (read-only) */}
                                        <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 mb-4">
                                            <p className="text-sm text-blue-300">
                                                <span className="font-semibold">Model:</span> {form.modelName || selected?.modelName || selected?.name}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">
                                                {modal === "add-variant" 
                                                    ? "This variant will inherit properties from the model. You can override specific values below."
                                                    : "Editing individual variant - changes only affect this yacht instance."}
                                            </p>
                                        </div>

                                        {/* IMAGE + DESCRIPTION */}
                                        <div className="grid grid-cols-2 gap-6">
                                            {/* IMAGE UPLOAD */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-300 mb-2.5 flex items-center gap-2">
                                                    <Ship size={16} className="text-yellow-400" />
                                                    Yacht Image (optional - uses model image if not provided)
                                                </label>

                                                {!form.imagePreview ? (
                                                    <motion.label
                                                        whileHover={{ scale: 1.02 }}
                                                        whileTap={{ scale: 0.98 }}
                                                        className={`mt-2 flex flex-col items-center justify-center h-40
                                                        rounded-xl border-2 border-dashed transition-all duration-300 cursor-pointer
                                                        border-yellow-500/30 bg-black/30 hover:border-yellow-500/50 hover:bg-black/40`}
                                                    >
                                                        <motion.div
                                                            animate={{ y: [0, -5, 0] }}
                                                            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                                            className="mb-2"
                                                        >
                                                            <Ship size={32} className="text-yellow-400/60" />
                                                        </motion.div>
                                                        <span className="text-sm text-gray-400 font-medium">
                                                            Click to upload variant image
                                                        </span>
                                                        <span className="text-xs text-gray-500 mt-1">
                                                            Optional - leave blank to use model image
                                                        </span>

                                                        <input
                                                            type="file"
                                                            accept="image/*"
                                                            onChange={(e) => {
                                                                handleImageUpload(e);
                                                                if (errors.image) {
                                                                    setErrors({ ...errors, image: "" });
                                                                }
                                                            }}
                                                            className="hidden"
                                                        />
                                                    </motion.label>
                                                ) : (
                                                    <motion.div
                                                        initial={{ opacity: 0, scale: 0.95 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        className="mt-2 relative group"
                                                    >
                                                        <div className="relative h-40 rounded-xl overflow-hidden border-2 border-yellow-500/30">
                                                            <img
                                                                src={form.imagePreview}
                                                                className="h-full w-full object-cover"
                                                                alt="Yacht preview"
                                                            />
                                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                                            <motion.button
                                                                whileHover={{ scale: 1.1, rotate: 90 }}
                                                                whileTap={{ scale: 0.9 }}
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setForm({ ...form, image: null, imagePreview: null });
                                                                }}
                                                                className="absolute top-3 right-3 bg-black/80 backdrop-blur-sm p-2 rounded-full
                                                                border border-white/20 hover:border-red-500/50 opacity-0 group-hover:opacity-100
                                                                transition-all duration-300 z-10"
                                                            >
                                                                <X size={16} className="text-white" />
                                                            </motion.button>
                                                        </div>
                                                    </motion.div>
                                                )}

                                                {errors.image && (
                                                    <motion.p
                                                        initial={{ opacity: 0, y: -5 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        className="mt-2 text-xs text-red-400 flex items-center gap-1"
                                                    >
                                                        {errors.image}
                                                    </motion.p>
                                                )}
                                            </div>

                                            {/* DESCRIPTION */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-300 mb-2.5">
                                                    Description (optional - uses model description if blank)
                                                </label>
                                                <div className={`relative rounded-xl transition-all duration-300 ${errors.description ? "ring-2 ring-red-500/50" : "ring-1 ring-yellow-500/20"
                                                    } focus-within:ring-2 focus-within:ring-yellow-500/50`}>
                                                    <textarea
                                                        rows={6}
                                                        className="w-full rounded-xl bg-black/40 backdrop-blur-sm px-5 py-3.5 text-white
                                                        border border-white/10 resize-none
                                                        focus:border-yellow-500/50 focus:bg-black/60
                                                        placeholder:text-gray-500 outline-none transition-all duration-300"
                                                        placeholder={selected?.description || "Enter description (optional)"}
                                                        value={form.description || ""}
                                                        onChange={(e) => {
                                                            setForm({ ...form, description: e.target.value });
                                                            if (errors.description) {
                                                                setErrors({ ...errors, description: "" });
                                                            }
                                                        }}
                                                    />
                                                </div>
                                                {errors.description && (
                                                    <motion.p
                                                        initial={{ opacity: 0, y: -5 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        className="mt-2 text-xs text-red-400 flex items-center gap-1"
                                                    >
                                                        {errors.description}
                                                    </motion.p>
                                                )}
                                            </div>
                                        </div>

                                        {/* INPUT GRID */}
                                        <div className="grid grid-cols-2 gap-6">
                                            {/* Yacht Name (optional for variants - auto-generated) */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-300 mb-2.5">
                                                    Yacht Name (optional - auto-generated if blank)
                                                </label>
                                                <div className={`relative rounded-xl transition-all duration-300 ${errors.name ? "ring-2 ring-red-500/50" : "ring-1 ring-yellow-500/20"
                                                    } focus-within:ring-2 focus-within:ring-yellow-500/50`}>
                                                    <input
                                                        className="w-full rounded-xl bg-black/40 backdrop-blur-sm px-5 py-3.5 text-white
                                                        border border-white/10
                                                        focus:border-yellow-500/50 focus:bg-black/60
                                                        placeholder:text-gray-500 outline-none transition-all duration-300"
                                                        placeholder={`e.g., ${form.modelName || selected?.name} #2`}
                                                        value={form.name || ""}
                                                        onChange={(e) => {
                                                            setForm({ ...form, name: e.target.value });
                                                            if (errors.name) {
                                                                setErrors({ ...errors, name: "" });
                                                            }
                                                        }}
                                                    />
                                                </div>
                                                {errors.name && (
                                                    <motion.p
                                                        initial={{ opacity: 0, y: -5 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        className="mt-2 text-xs text-red-400 flex items-center gap-1"
                                                    >
                                                        {errors.name}
                                                    </motion.p>
                                                )}
                                            </div>

                                            {/* Price */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-300 mb-2.5 flex items-center gap-2">
                                                    <DollarSign size={16} className="text-yellow-400" />
                                                    Price / day
                                                </label>
                                                <div className={`relative rounded-xl transition-all duration-300 ${errors.price ? "ring-2 ring-red-500/50" : "ring-1 ring-yellow-500/20"
                                                    } focus-within:ring-2 focus-within:ring-yellow-500/50`}>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        className="w-full rounded-xl bg-black/40 backdrop-blur-sm px-5 py-3.5 text-white
                                                        border border-white/10
                                                        focus:border-yellow-500/50 focus:bg-black/60
                                                        placeholder:text-gray-500 outline-none transition-all duration-300"
                                                        placeholder={selected?.price ? `${selected.price}` : "0.00 (inherits from model if blank)"}
                                                        value={form.price || ""}
                                                        onChange={(e) => {
                                                            setForm({ ...form, price: e.target.value });
                                                            if (errors.price) {
                                                                setErrors({ ...errors, price: "" });
                                                            }
                                                        }}
                                                    />
                                                </div>
                                                {errors.price && (
                                                    <motion.p
                                                        initial={{ opacity: 0, y: -5 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        className="mt-2 text-xs text-red-400 flex items-center gap-1"
                                                    >
                                                        {errors.price}
                                                    </motion.p>
                                                )}
                                            </div>

                                            {/* Capacity */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-300 mb-2.5 flex items-center gap-2">
                                                    <Users size={16} className="text-yellow-400" />
                                                    Capacity
                                                </label>
                                                <div className={`relative rounded-xl transition-all duration-300 ${errors.capacity ? "ring-2 ring-red-500/50" : "ring-1 ring-yellow-500/20"
                                                    } focus-within:ring-2 focus-within:ring-yellow-500/50`}>
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        className="w-full rounded-xl bg-black/40 backdrop-blur-sm px-5 py-3.5 text-white
                                                        border border-white/10
                                                        focus:border-yellow-500/50 focus:bg-black/60
                                                        placeholder:text-gray-500 outline-none transition-all duration-300"
                                                        placeholder={selected?.capacity ? `${selected.capacity} guests (inherits from model if blank)` : "Enter capacity (inherits from model if blank)"}
                                                        value={form.capacity || ""}
                                                        onChange={(e) => {
                                                            setForm({ ...form, capacity: e.target.value });
                                                            if (errors.capacity) {
                                                                setErrors({ ...errors, capacity: "" });
                                                            }
                                                        }}
                                                    />
                                                </div>
                                                {errors.capacity && (
                                                    <motion.p
                                                        initial={{ opacity: 0, y: -5 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        className="mt-2 text-xs text-red-400 flex items-center gap-1"
                                                    >
                                                        {errors.capacity}
                                                    </motion.p>
                                                )}
                                            </div>

                                            {/* Location */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-300 mb-2.5">
                                                    Location
                                                </label>
                                                <div className={`relative rounded-xl transition-all duration-300 ${errors.location ? "ring-2 ring-red-500/50" : "ring-1 ring-yellow-500/20"
                                                    } focus-within:ring-2 focus-within:ring-yellow-500/50`}>
                                                    <input
                                                        className="w-full rounded-xl bg-black/40 backdrop-blur-sm px-5 py-3.5 text-white
                                                        border border-white/10
                                                        focus:border-yellow-500/50 focus:bg-black/60
                                                        placeholder:text-gray-500 outline-none transition-all duration-300"
                                                        placeholder={selected?.location || "Enter location (optional - inherits from model)"}
                                                        value={form.location || ""}
                                                        onChange={(e) => {
                                                            setForm({ ...form, location: e.target.value });
                                                            if (errors.location) {
                                                                setErrors({ ...errors, location: "" });
                                                            }
                                                        }}
                                                    />
                                                </div>
                                                {errors.location && (
                                                    <motion.p
                                                        initial={{ opacity: 0, y: -5 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        className="mt-2 text-xs text-red-400 flex items-center gap-1"
                                                    >
                                                        {errors.location}
                                                    </motion.p>
                                                )}
                                            </div>

                                            {/* Type (for variants - inherits from model) */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-300 mb-2.5">
                                                    Type (inherits from model)
                                                </label>
                                                <div className={`relative rounded-xl transition-all duration-300 ${errors.type ? "ring-2 ring-red-500/50" : "ring-1 ring-yellow-500/20"
                                                    } focus-within:ring-2 focus-within:ring-yellow-500/50`}>
                                                    <select
                                                        className="w-full rounded-xl bg-black/40 backdrop-blur-sm px-5 py-3.5 text-white
                                                        border border-white/10
                                                        focus:border-yellow-500/50 focus:bg-black/60
                                                        outline-none transition-all duration-300"
                                                        value={form.type || selected?.type || "MOTOR"}
                                                        onChange={(e) => {
                                                            setForm({ ...form, type: e.target.value });
                                                            if (errors.type) {
                                                                setErrors({ ...errors, type: "" });
                                                            }
                                                        }}
                                                    >
                                                        <option value="MOTOR">Motor</option>
                                                        <option value="SAILING">Sailing</option>
                                                        <option value="LUXURY">Luxury</option>
                                                        <option value="CATAMARAN">Catamaran</option>
                                                    </select>
                                                </div>
                                            </div>

                                            {/* Status (for edit-variant only) */}
                                            {modal === "edit-variant" && (
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-300 mb-2.5">
                                                        Status
                                                    </label>
                                                    <div className={`relative rounded-xl transition-all duration-300 ${errors.status ? "ring-2 ring-red-500/50" : "ring-1 ring-yellow-500/20"
                                                        } focus-within:ring-2 focus-within:ring-yellow-500/50`}>
                                                        <select
                                                            className="w-full rounded-xl bg-black/40 backdrop-blur-sm px-5 py-3.5 text-white
                                                            border border-white/10
                                                            focus:border-yellow-500/50 focus:bg-black/60
                                                            outline-none transition-all duration-300"
                                                            value={form.status || "AVAILABLE"}
                                                            onChange={(e) => {
                                                                setForm({ ...form, status: e.target.value });
                                                            }}
                                                        >
                                                            <option value="AVAILABLE">Available</option>
                                                            <option value="RENTED">Rented</option>
                                                            <option value="MAINTENANCE">Maintenance</option>
                                                        </select>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex justify-between items-center pt-6 border-t border-white/10">
                                            <motion.button
                                                whileHover={{ scale: 1.02, backgroundColor: "rgba(255, 255, 255, 0.1)" }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={() => setModal(null)}
                                                className="px-7 py-3 rounded-xl border border-white/20
                                                text-gray-300 hover:border-white/30
                                                transition-all duration-300 font-medium backdrop-blur-sm"
                                            >
                                                Cancel
                                            </motion.button>

                                            <motion.button
                                                whileHover={{
                                                    scale: 1.03,
                                                    boxShadow: "0 10px 30px rgba(234, 179, 8, 0.4)"
                                                }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={modal === "edit-variant" ? saveVariantChanges : addVariant}
                                                className="px-9 py-3 rounded-xl bg-gradient-to-r from-yellow-500 to-yellow-400
                                                text-black font-bold shadow-xl shadow-yellow-500/30
                                                hover:from-yellow-400 hover:to-yellow-300
                                                transition-all duration-300 relative overflow-hidden group"
                                            >
                                                <span className="relative z-10 flex items-center gap-2">
                                                    {modal === "edit-variant" ? <Pencil size={20} /> : <Plus size={20} />}
                                                    {modal === "edit-variant" ? "Save Changes" : "Add Variant"}
                                                </span>
                                                <motion.div
                                                    className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-yellow-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                                    initial={{ x: "-100%" }}
                                                    whileHover={{ x: "100%" }}
                                                    transition={{ duration: 0.6 }}
                                                />
                                            </motion.button>
                                        </div>
                                    </motion.div>
                                )}


                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
                <AnimatePresence>
                    {yachtToDelete && (
                        <motion.div
                            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            <motion.div
                                initial={{ scale: 0.95, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.95, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="w-[420px] rounded-2xl bg-gradient-to-b
                   from-[#0b1220] to-[#0f172a]
                   border border-white/10 shadow-2xl overflow-hidden"
                            >
                                {/* HEADER */}
                                <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                                    <h3 className="text-lg font-semibold text-red-400">
                                        Delete Yacht
                                    </h3>
                                    <button
                                        onClick={() => setYachtToDelete(null)}
                                        className="p-2 rounded-full hover:bg-white/10 transition"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>

                                {/* BODY */}
                                <div className="px-6 py-5 text-sm text-gray-300">
                                    Are you sure you want to delete
                                    <span className="font-semibold text-white">
                                        {" "}
                                        {yachtToDelete.id}
                                    </span>
                                    ?
                                    <p className="mt-2 text-gray-400">
                                        This action cannot be undone.
                                    </p>
                                </div>

                                {/* ACTIONS */}
                                <div className="px-6 py-4 flex justify-end gap-3 border-t border-white/10">
                                    <button
                                        onClick={() => setYachtToDelete(null)}
                                        className="px-5 py-2 rounded-xl border border-white/10
                       text-gray-300 hover:bg-white/5 transition"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        onClick={confirmDeleteYacht}
                                        className="px-5 py-2 rounded-xl bg-red-500
                       text-white hover:bg-red-400 transition"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

            </div>

        </AdminLayout >
    );
}
export default Yachts;