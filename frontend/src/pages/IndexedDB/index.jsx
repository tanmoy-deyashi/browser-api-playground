import { useEffect, useState, useCallback } from "react";

import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Stack,
    TextField,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Chip,
} from "@mui/material";

import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import StorageIcon from "@mui/icons-material/Storage";

import PageHeader from "../../components/PageHeader.jsx";
import FeatureCard from "../../components/FeatureCard.jsx";

import {
    addUser,
    getUsers,
    getUserByEmail,
    updateUser,
    deleteUser,
    clearUsers,
} from "../../utilities/indexedDB.js";

const initialForm = {
    name: "",
    email: "",
};

export default function IndexedDBPage() {
    const [users, setUsers] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editingUser, setEditingUser] = useState(null);
    const [searchEmail, setSearchEmail] = useState("");
    const [searchResult, setSearchResult] = useState(null);
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);

    const notify = (text, severity = "success") => {
        setMessage({ text, severity });
    };

    const refreshUsers = useCallback(async () => {
        try {
            const records = await getUsers();
            setUsers(records);
        } catch (error) {
            setMessage({
                text: error.message,
                severity: "error",
            });
        }
    }, []);

    useEffect(() => {
        refreshUsers();
    }, [refreshUsers]);

    const resetForm = () => {
        setForm(initialForm);
        setEditingUser(null);
    };

    const handleSave = async (event) => {
        event.preventDefault();

        const name = form.name.trim();
        const email = form.email.trim().toLowerCase();

        if (!name || !email) {
            notify("Name and email are required.", "error");
            return;
        }

        setLoading(true);

        try {
            if (editingUser) {
                await updateUser({
                    ...editingUser,
                    name,
                    email,
                });

                notify("User updated successfully.");
            } else {
                await addUser({ name, email });

                notify("User created successfully.");
            }

            resetForm();
            setSearchResult(null);
            await refreshUsers();
        } catch (error) {
            notify(
                error.name === "ConstraintError"
                    ? "This email already exists."
                    : error.message,
                "error"
            );
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (user) => {
        setEditingUser(user);

        setForm({
            name: user.name,
            email: user.email,
        });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this user?")) return;

        try {
            await deleteUser(id);

            if (editingUser?.id === id) {
                resetForm();
            }

            setSearchResult(null);
            await refreshUsers();

            notify("User deleted successfully.");
        } catch (error) {
            notify(error.message, "error");
        }
    };

    const handleClear = async () => {
        if (!window.confirm("Delete all users?")) return;

        try {
            await clearUsers();
            resetForm();
            setSearchResult(null);
            await refreshUsers();

            notify("Object store cleared.");
        } catch (error) {
            notify(error.message, "error");
        }
    };

    const handleSearch = async () => {
        try {
            const user = await getUserByEmail(
                searchEmail.trim().toLowerCase()
            );

            setSearchResult(user ?? null);

            notify(
                user ? "User found using email index." : "User not found.",
                user ? "success" : "warning"
            );
        } catch (error) {
            notify(error.message, "error");
        }
    };

    return (
        <>
            <PageHeader
                title="IndexedDB Playground"
                description="Explore asynchronous, transactional browser databases."
                action={
                    <Button
                        variant="outlined"
                        onClick={refreshUsers}
                    >
                        Refresh
                    </Button>
                }
            />

            {message && (
                <Alert
                    severity={message.severity}
                    onClose={() => setMessage(null)}
                    sx={{ mb: 3 }}
                >
                    {message.text}
                </Alert>
            )}

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "1fr",
                        md: "repeat(3, minmax(0, 1fr))",
                    },
                    gap: 2,
                    mb: 3,
                }}
            >
                <FeatureCard
                    title="Database"
                    value="BrowserPlaygroundDB"
                    icon={StorageIcon}
                />

                <FeatureCard
                    title="Object Store"
                    value="users"
                    icon={StorageIcon}
                    color="secondary"
                />

                <FeatureCard
                    title="Total Records"
                    value={users.length}
                    icon={StorageIcon}
                    color="success"
                />
            </Box>

            <Card variant="outlined" sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        {editingUser ? "Update User" : "Create User"}
                    </Typography>

                    <Box component="form" onSubmit={handleSave}>
                        <Stack spacing={2}>
                            <TextField
                                label="Name"
                                value={form.name}
                                onChange={(event) =>
                                    setForm((previous) => ({
                                        ...previous,
                                        name: event.target.value,
                                    }))
                                }
                                required
                                fullWidth
                            />

                            <TextField
                                label="Email"
                                type="email"
                                value={form.email}
                                onChange={(event) =>
                                    setForm((previous) => ({
                                        ...previous,
                                        email: event.target.value,
                                    }))
                                }
                                required
                                fullWidth
                            />

                            <Stack direction="row" spacing={2}>
                                <Button
                                    type="submit"
                                    variant="contained"
                                    disabled={loading}
                                >
                                    {loading
                                        ? "Saving..."
                                        : editingUser
                                            ? "Update User"
                                            : "Create User"}
                                </Button>

                                <Button onClick={resetForm}>
                                    Reset
                                </Button>
                            </Stack>
                        </Stack>
                    </Box>
                </CardContent>
            </Card>

            <Card variant="outlined" sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Search Using Index
                    </Typography>

                    <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={2}
                    >
                        <TextField
                            label="Search by email"
                            value={searchEmail}
                            onChange={(event) =>
                                setSearchEmail(event.target.value)
                            }
                            fullWidth
                        />

                        <Button
                            variant="outlined"
                            onClick={handleSearch}
                            disabled={!searchEmail.trim()}
                        >
                            Search
                        </Button>
                    </Stack>

                    {searchResult && (
                        <Box
                            component="pre"
                            sx={{
                                p: 2,
                                bgcolor: "action.hover",
                                overflowX: "auto",
                            }}
                        >
                            {JSON.stringify(searchResult, null, 2)}
                        </Box>
                    )}
                </CardContent>
            </Card>

            <Card variant="outlined">
                <CardContent>
                    <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        sx={{ mb: 2 }}
                    >
                        <Typography variant="h6">
                            Stored Records
                        </Typography>

                        <Button
                            color="error"
                            variant="outlined"
                            onClick={handleClear}
                            disabled={!users.length}
                        >
                            Clear All
                        </Button>
                    </Stack>

                    <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                        <Chip label="Version: 1" />
                        <Chip label="Primary Key: id" />
                        <Chip label="Unique Index: email" />
                    </Stack>

                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>ID</TableCell>
                                    <TableCell>Name</TableCell>
                                    <TableCell>Email</TableCell>
                                    <TableCell>Created At</TableCell>
                                    <TableCell align="right">
                                        Actions
                                    </TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {users.map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell>{user.id}</TableCell>
                                        <TableCell>{user.name}</TableCell>
                                        <TableCell>{user.email}</TableCell>

                                        <TableCell>
                                            {new Date(
                                                user.createdAt
                                            ).toLocaleString()}
                                        </TableCell>

                                        <TableCell align="right">
                                            <IconButton
                                                color="primary"
                                                aria-label="Edit user"
                                                onClick={() =>
                                                    handleEdit(user)
                                                }
                                            >
                                                <EditIcon />
                                            </IconButton>

                                            <IconButton
                                                color="error"
                                                aria-label="Delete user"
                                                onClick={() =>
                                                    handleDelete(user.id)
                                                }
                                            >
                                                <DeleteIcon />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}

                                {!users.length && (
                                    <TableRow>
                                        <TableCell
                                            colSpan={5}
                                            align="center"
                                        >
                                            No records found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>
        </>
    );
}