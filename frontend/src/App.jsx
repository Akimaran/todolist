import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api/tasks";

function App() {

    const [tasks, setTasks] = useState([]);

    const [title, setTitle] = useState("");

    const [description, setDescription] = useState("");

    const [search, setSearch] = useState("");

    const [filter, setFilter] = useState("all");

    const [editingId, setEditingId] = useState(null);

    const [stats, setStats] = useState({
        totalTasks: 0,
        completedTasks: 0,
        pendingTasks: 0,
        completionPercentage: 0
    });


    // FETCH TASKS
    const fetchTasks = async () => {

        try {

            const response = await fetch(API);

            if (!response.ok) {
                throw new Error("Failed to fetch tasks");
            }

            const data = await response.json();

            setTasks(data);

        } catch (error) {

            console.error(error);

        }

    };


    // FETCH WORKER STATISTICS
    const fetchStats = async () => {

        try {

            const response = await fetch(`${API}/stats/summary`);

            const data = await response.json();

            setStats(data);

        } catch (error) {

            console.error(error);

        }

    };


    useEffect(() => {

        fetchTasks();

    }, []);


    useEffect(() => {

        fetchStats();

    }, [tasks]);


    // ADD / UPDATE TASK
    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!title.trim()) return;

        const taskData = {
            title,
            description
        };

        try {

            const url = editingId
                ? `${API}/${editingId}`
                : API;

            const method = editingId ? "PUT" : "POST";

            const response = await fetch(url, {

                method,

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(taskData)

            });

            if (!response.ok) {
                throw new Error("Task operation failed");
            }

            setTitle("");

            setDescription("");

            setEditingId(null);

            fetchTasks();

        } catch (error) {

            alert(error.message);

        }

    };


    // DELETE TASK
    const deleteTask = async (id) => {

        if (!window.confirm("Delete this task?")) return;

        try {

            const response = await fetch(`${API}/${id}`, {
                method: "DELETE"
            });

            if (!response.ok) {
                throw new Error("Delete failed");
            }

            fetchTasks();

        } catch (error) {

            alert(error.message);

        }

    };


    // COMPLETE TASK
    const completeTask = async (id) => {

        try {

            const response = await fetch(
                `${API}/${id}/complete`,
                {
                    method: "PATCH"
                }
            );

            if (!response.ok) {
                throw new Error("Update failed");
            }

            fetchTasks();

        } catch (error) {

            alert(error.message);

        }

    };


    // EDIT TASK
    const editTask = (task) => {

        setEditingId(task._id);

        setTitle(task.title);

        setDescription(task.description);

    };


    // FILTER TASKS
    const filteredTasks = tasks.filter((task) => {

        const matchesSearch = task.title
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesFilter =
            filter === "all" ||
            (filter === "completed" && task.completed) ||
            (filter === "pending" && !task.completed);

        return matchesSearch && matchesFilter;

    });


    return (

        <div className="container">

            <header>
                <h1>My To-Do List</h1>
                <p>Manage your daily tasks efficiently</p>
            </header>


            {/* STATISTICS */}

            <div className="stats">

                <div className="stat-card">
                    <h3>Total Tasks</h3>
                    <h2>{stats.totalTasks}</h2>
                </div>

                <div className="stat-card">
                    <h3>Completed</h3>
                    <h2>{stats.completedTasks}</h2>
                </div>

                <div className="stat-card">
                    <h3>Pending</h3>
                    <h2>{stats.pendingTasks}</h2>
                </div>

                <div className="stat-card">
                    <h3>Progress</h3>
                    <h2>{stats.completionPercentage}%</h2>
                </div>

            </div>


            {/* TASK FORM */}

            <form onSubmit={handleSubmit}>

                <input
                    type="text"
                    placeholder="Enter task title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />

                <input
                    type="text"
                    placeholder="Enter description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />

                <button type="submit">

                    {editingId ? "Update Task" : "Add Task"}

                </button>

            </form>


            {/* SEARCH */}

            <input
                className="search"
                type="text"
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />


            {/* FILTER */}

            <div className="filters">

                <button onClick={() => setFilter("all")}>
                    All
                </button>

                <button onClick={() => setFilter("pending")}>
                    Pending
                </button>

                <button onClick={() => setFilter("completed")}>
                    Completed
                </button>

            </div>


            {/* TASK LIST */}

            <div className="task-list">

                {filteredTasks.length === 0 && (
                    <p>No tasks found.</p>
                )}

                {filteredTasks.map((task) => (

                    <div className="task-card" key={task._id}>

                        <div>

                            <h3 className={task.completed ? "done" : ""}>
                                {task.title}
                            </h3>

                            <p>{task.description}</p>

                            <small>
                                {task.completed ? "Completed" : "Pending"}
                            </small>

                        </div>

                        <div className="actions">

                            {!task.completed && (

                                <button onClick={() => completeTask(task._id)}>
                                    Complete
                                </button>

                            )}

                            <button onClick={() => editTask(task)}>
                                Edit
                            </button>

                            <button onClick={() => deleteTask(task._id)}>
                                Delete
                            </button>

                        </div>

                    </div>

                ))}

            </div>

        </div>

    );

}

export default App;