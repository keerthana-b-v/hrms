import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { getToken } from '../../utils/auth';
import Topbar from '../../components/Topbar';
import Sidebar from '../../components/Sidebar';
import { logout } from '../../utils/auth';

const CompanyHierarchy = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHierarchy = async () => {
            try {
                const response = await axios.get('http://localhost:5000/users/hierarchy', {
                    headers: { Authorization: `Bearer ${getToken()}` }
                });
                if (response.data.success) {
                    setUsers(response.data.hierarchy);
                }
            } catch (error) {
                console.error("Error fetching hierarchy:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchHierarchy();
    }, []);

    const TreeNode = ({ node, children }) => {
        const [expanded, setExpanded] = useState(true);
        const hasChildren = children && children.length > 0;

        return (
            <li className="tree-li">
                <div className="tree-node-content">
                    <div
                        className="node-card"
                        style={getCardStyle(node.access_level)}
                        onClick={() => hasChildren && setExpanded(!expanded)}
                    >
                        <div className="node-avatar">
                            {node.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="node-info">
                            <span className="node-name">{node.name}</span>
                            <span className="node-title">{node.job_title}</span>
                            <span className="node-dept">{node.role}</span>
                        </div>
                        <div className="node-level-tag">L{node.access_level}</div>
                        {hasChildren && (
                            <div className="toggle-indicator" style={{
                                position: 'absolute', bottom: '-10px', left: '50%', transform: 'translateX(-50%)',
                                width: '20px', height: '20px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '50%',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', cursor: 'pointer', zIndex: 20
                            }}>
                                {expanded ? '−' : '+'}
                            </div>
                        )}
                    </div>
                </div>
                {hasChildren && expanded && (
                    <ul className="tree-ul animate-fade-in">
                        {children}
                    </ul>
                )}
            </li>
        );
    };

    const buildTree = (parentId = null, isRoot = false) => {
        let targets = [];
        if (isRoot) {
            const userIds = users.map(u => u.id);
            targets = users.filter(user => !user.manager_id || !userIds.includes(user.manager_id));
        } else {
            targets = users.filter(user => user.manager_id === parentId);
        }

        if (targets.length === 0) return null;

        return targets.map(user => (
            <React.Fragment key={user.id}>
                {/* Find children automatically to pass to TreeNode to decide "hasChildren" state */}
                <TreeNode node={user}>
                    {buildTree(user.id)}
                </TreeNode>
            </React.Fragment>
        ));
    };

    const getCardStyle = (level) => {
        let borderColor = '#0f172a';
        if (level === 3) borderColor = '#f59e0b'; // Gold for Top Level
        if (level === 2) borderColor = '#3b82f6'; // Blue for Managers

        return {
            borderTop: `4px solid ${borderColor}`,
            background: 'linear-gradient(to bottom, #ffffff, #fafafa)'
        };
    };

    return (
        <>
            <Sidebar onLogout={logout} />
            <div className="dashboard-container">
                <Topbar title="Organization Chart" subtitle="Visual representation of company hierarchy and reporting lines" />

                <div className="hierarchy-wrapper" style={{
                    background: '#fff',
                    borderRadius: '24px',
                    padding: '60px 40px',
                    minHeight: '700px',
                    border: '1px solid #e2e8f0',
                    overflow: 'auto',
                    boxShadow: 'inset 0 0 20px rgba(0,0,0,0.02)'
                }}>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '100px', color: '#64748b' }}>Constructing organizational tree...</div>
                    ) : (
                        <div className="mind-tree">
                            <ul className="tree-ul">
                                {buildTree(null, true)}
                            </ul>
                        </div>
                    )}
                </div>

                <style>{`
                    .mind-tree {
                        text-align: center;
                        white-space: nowrap;
                    }
                    .tree-ul {
                        padding-top: 40px;
                        position: relative;
                        transition: all 0.5s;
                        display: flex;
                        justify-content: center;
                        gap: 40px;
                    }
                    .tree-li {
                        float: left;
                        text-align: center;
                        list-style-type: none;
                        position: relative;
                        padding: 40px 10px 0 10px;
                        transition: all 0.5s;
                    }
                    /* Connectors */
                    .tree-li::before, .tree-li::after {
                        content: '';
                        position: absolute;
                        top: 0;
                        right: 50%;
                        border-top: 2px solid #cbd5e1;
                        width: 50%;
                        height: 40px;
                    }
                    .tree-li::after {
                        right: auto;
                        left: 50%;
                        border-left: 2px solid #cbd5e1;
                    }
                    .tree-li:only-child::after, .tree-li:only-child::before {
                        display: none;
                    }
                    .tree-li:only-child {
                        padding-top: 0;
                    }
                    .tree-li:first-child::before, .tree-li:last-child::after {
                        border: 0 none;
                    }
                    .tree-li:last-child::before {
                        border-right: 2px solid #cbd5e1;
                        border-radius: 0 10px 0 0;
                    }
                    .tree-li:first-child::after {
                        border-radius: 10px 0 0 0;
                    }
                    .tree-ul ul::before {
                        content: '';
                        position: absolute;
                        top: 0;
                        left: 50%;
                        border-left: 2px solid #cbd5e1;
                        width: 0;
                        height: 40px;
                    }
                    .node-card {
                        background: #fff;
                        padding: 16px 20px;
                        border-radius: 16px;
                        box-shadow: 0 10px 25px -5px rgba(0,0,0,0.1);
                        display: flex;
                        align-items: center;
                        gap: 16px;
                        width: 260px;
                        min-height: 90px;
                        text-align: left;
                        margin: 0 auto;
                        position: relative;
                        border: 1px solid #f1f5f9;
                        z-index: 10;
                        cursor: pointer;
                        transition: transform 0.2s, box-shadow 0.2s;
                    }
                    .node-card:hover {
                        transform: translateY(-5px);
                        box-shadow: 0 15px 30px -5px rgba(0,0,0,0.15);
                    }
                    .node-avatar {
                        width: 48px;
                        height: 48px;
                        border-radius: 12px;
                        background: #f1f5f9;
                        color: #334155;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-weight: 800;
                        font-size: 1.25rem;
                        box-shadow: inset 0 2px 4px rgba(0,0,0,0.05);
                    }
                    .node-info {
                        display: flex;
                        flex-direction: column;
                        overflow: hidden;
                    }
                    .node-name {
                        font-weight: 700;
                        color: #1e293b;
                        font-size: 1rem;
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                    }
                    .node-title {
                        font-size: 0.8rem;
                        color: #64748b;
                        font-weight: 500;
                        margin-top: 2px;
                    }
                    .node-dept {
                        font-size: 0.7rem;
                        color: #94a3b8;
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                        margin-top: 4px;
                    }
                    .node-level-tag {
                        position: absolute;
                        top: -12px;
                        right: 12px;
                        background: #fff;
                        border: 1px solid #e2e8f0;
                        font-size: 0.65rem;
                        padding: 4px 8px;
                        border-radius: 20px;
                        font-weight: 800;
                        color: #475569;
                        box-shadow: 0 2px 5px rgba(0,0,0,0.05);
                    }
                    @keyframes fadeIn {
                        from { opacity: 0; transform: translateY(-10px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                    .animate-fade-in {
                        animation: fadeIn 0.3s ease-out forwards;
                    }
                `}</style>
            </div>
        </>
    );
};

export default CompanyHierarchy;
