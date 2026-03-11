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

    // Helper to get total report count for a manager (including filtered employees)
    const getReportCount = (userId) => {
        return users.filter(u => u.manager_id === userId).length;
    };

    const TreeNode = ({ node, children }) => {
        const [expanded, setExpanded] = useState(true);
        const hasChildren = children && children.length > 0;
        const reportCount = getReportCount(node.id);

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
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                                <span className="node-dept">{node.role}</span>
                                {reportCount > 0 && (
                                    <span style={{ 
                                        fontSize: '10px', 
                                        background: '#f1f5f9', 
                                        padding: '2px 6px', 
                                        borderRadius: '4px', 
                                        color: '#64748b',
                                        fontWeight: '700'
                                    }}>
                                        {reportCount} Reports
                                    </span>
                                )}
                            </div>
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
            // Root nodes: No manager or manager not in list
            targets = users.filter(user => !user.manager_id || !userIds.includes(user.manager_id));
        } else {
            // Find direct reports for this parent
            targets = users.filter(user => user.manager_id === parentId);
        }

        // PROFESSIONAL FILTER: 
        // Hide regular employees who don't manage anyone else.
        // We only show Admins, HR, Managers, or anyone who has reports.
        const filteredTargets = targets.filter(u => {
            const role = u.role?.toLowerCase();
            const hasReports = users.some(other => other.manager_id === u.id);
            return role === 'admin' || role === 'hr' || role === 'manager' || hasReports;
        });

        if (filteredTargets.length === 0) return null;

        return filteredTargets.map(user => (
            <React.Fragment key={user.id}>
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
            <div className="dashboard-container hierarchy-page-container">
                <Topbar title="Organization Chart" subtitle="Visual representation of company hierarchy and reporting lines" />

                <div className="hierarchy-wrapper">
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
                    .hierarchy-page-container {
                        height: 100vh;
                        display: flex;
                        flex-direction: column;
                        overflow: hidden;
                    }
                    .hierarchy-wrapper {
                        flex: 1;
                        background: #fff;
                        border-radius: 20px 20px 0 0;
                        padding: 40px;
                        margin: 0 24px 24px 24px;
                        border: 1px solid #e2e8f0;
                        overflow: auto;
                        box-shadow: inset 0 0 20px rgba(0,0,0,0.02);
                        position: relative;
                        display: block;
                    }
                    .mind-tree {
                        text-align: center;
                        margin: 0 auto;
                        padding-bottom: 40px;
                        min-width: fit-content;
                    }
                    .tree-ul {
                        padding-top: 40px;
                        position: relative;
                        transition: all 0.5s;
                        display: flex;
                        justify-content: center;
                        padding-left: 0;
                        gap: 20px;
                    }
                    .tree-li {
                        text-align: center;
                        list-style-type: none;
                        position: relative;
                        padding: 40px 10px 0 10px;
                        transition: all 0.5s;
                        min-width: fit-content;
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
                        padding: 14px 18px;
                        border-radius: 16px;
                        box-shadow: 0 10px 25px -5px rgba(0,0,0,0.08);
                        display: flex;
                        align-items: center;
                        gap: 14px;
                        width: 240px;
                        min-height: 90px;
                        text-align: left;
                        margin: 0 auto;
                        position: relative;
                        border: 1px solid #f1f5f9;
                        z-index: 10;
                        cursor: pointer;
                        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    }
                    .node-card:hover {
                        transform: translateY(-5px) scale(1.02);
                        box-shadow: 0 20px 40px -10px rgba(0,0,0,0.12);
                        border-color: #cbd5e1;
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
                        font-size: 1.2rem;
                        box-shadow: inset 0 2px 4px rgba(0,0,0,0.05);
                    }
                    .node-info {
                        display: flex;
                        flex-direction: column;
                        overflow: hidden;
                        flex: 1;
                    }
                    .node-name {
                        font-weight: 700;
                        color: #1e293b;
                        font-size: 0.95rem;
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                    }
                    .node-title {
                        font-size: 0.8rem;
                        color: #64748b;
                        font-weight: 500;
                        margin-top: 1px;
                    }
                    .node-dept {
                        font-size: 0.7rem;
                        color: #94a3b8;
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                        margin-top: 3px;
                    }
                    .node-level-tag {
                        position: absolute;
                        top: -10px;
                        right: 12px;
                        background: #fff;
                        border: 1px solid #e2e8f0;
                        font-size: 0.65rem;
                        padding: 3px 8px;
                        border-radius: 20px;
                        font-weight: 800;
                        color: #475569;
                    }
                    .toggle-indicator {
                        position: absolute;
                        bottom: -10px;
                        left: 50%;
                        transform: translateX(-50%);
                        width: 20px;
                        height: 20px;
                        background: #fff;
                        border: 1px solid #cbd5e1;
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 12px;
                        cursor: pointer;
                        z-index: 20;
                        box-shadow: 0 2px 4px rgba(0,0,0,0.05);
                    }
                    
                    @media (max-width: 1024px) {
                        .tree-ul {
                            flex-direction: column;
                            align-items: center;
                            gap: 30px;
                        }
                        .tree-li {
                            padding: 30px 0 0 0;
                            min-width: 100%;
                        }
                        .tree-li::before, .tree-li::after, .tree-ul ul::before {
                            display: none;
                        }
                        .node-card {
                            max-width: 320px;
                        }
                    }

                    @keyframes fadeIn {
                        from { opacity: 0; transform: translateY(-10px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                    .animate-fade-in {
                        animation: fadeIn 0.4s ease-out forwards;
                    }
                `}</style>
            </div>
        </>
    );
};

export default CompanyHierarchy;
