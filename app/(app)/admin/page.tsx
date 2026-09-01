"use client";

import React, { useState, useEffect } from "react";
import { User, Shield, List as ListIcon, Plus, Loader2, AlertCircle, Trash2 } from "lucide-react";
import { getUsers, createUser, deleteUser, User as UserType, getDropdownList, createDropdownItem } from "@/lib/api/admin";
import Modal from "@/components/ui/Modal";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { getCurrentUser, isAuthenticated } from "@/lib/api/client";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";

const dropdownLists = [
  "lista_alkuperainen_kasvupaikka", "lista_alkuperainen_levinneisyys", "lista_alkuperainen_vai_tulokas",
  "lista_alkuperatyyppi", "lista_ei_kesta_seuraavia_torjunta_aineita", "lista_haku", "lista_hyotykaytto",
  "lista_ilmastonkestavyys", "lista_isokoodi", "lista_kasvinsaapuminen", "lista_kasvumuoto",
  "lista_kasvupaikka_suomessa", "lista_kayttotarkoitus", "lista_kestaa_seuraavia_torjunta_aineita",
  "lista_kieli", "lista_koristekaytto", "lista_laakekaytto", "lista_lahettajantyyppi",
  "lista_levinneisyysalue_maailmalla", "lista_lisaystapa", "lista_luonnonsuojeluarvo_muualla",
  "lista_luonnonsuojeluarvo_suomessa", "lista_luonnonvarainen_levinneisyys", "lista_maarittaja",
  "lista_maaritysmerkinta", "lista_millaisenasaatu", "lista_naytteensijainti", "lista_naytteentyyppi",
  "lista_neuvoisuus_kotisuus", "lista_osasto", "lista_polytystapa", "lista_puutarhanerikoiskokoelma",
  "lista_puutarhanomakokoelma", "lista_rauhoitukset", "lista_siemenia_jaljella", "lista_sopimukset",
  "lista_status", "lista_tarkastajanimi", "lista_tarkastaja", "lista_tuulenkestavyys", "lista_varsi",
  "lista_viherrakentamiskaytto", "lista_viljelyn_tarkoitus", "lista_ymparistoindikaattoriluonne"
];

export default function AdminPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState<"users" | "dropdowns">("users");

  // User state
  const [users, setUsers] = useState<UserType[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [userForm, setUserForm] = useState({ username: "", password: "", role_name: "staff" });
  const [userError, setUserError] = useState("");

  // Dropdown state
  const [selectedList, setSelectedList] = useState(dropdownLists[0]);
  const [listItems, setListItems] = useState<any[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listModalOpen, setListModalOpen] = useState(false);
  const [listForm, setListForm] = useState<{NIMI: string; KOODI?: string; NUMERO?: string}>({ NIMI: "" });
  const [listError, setListError] = useState("");

  useEffect(() => {
    if (!isAuthenticated()) {
      window.location.href = "/login?next=/admin";
      return;
    }
    getCurrentUser().then(user => {
      if (user?.role_name === "admin") {
        setIsAdmin(true);
      } else {
        setIsAdmin(false);
      }
    });
  }, []);

  useEffect(() => {
    if (isAdmin) {
      if (activeTab === "users") {
        fetchUsers();
      } else {
        fetchList(selectedList);
      }
    }
  }, [activeTab, selectedList, isAdmin]);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (e: any) {
      setUserError(e.message || "Failed to load users");
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchList = async (listName: string) => {
    setLoadingList(true);
    try {
      const data = await getDropdownList(listName);
      setListItems(data);
    } catch (e: any) {
      setListError(e.message || "Failed to load list");
    } finally {
      setLoadingList(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserError("");
    try {
      await createUser(userForm);
      setUserModalOpen(false);
      setUserForm({ username: "", password: "", role_name: "staff" });
      fetchUsers();
    } catch (e: any) {
      setUserError(e.message || "Failed to create user");
    }
  };

  const handleDeleteUser = async (id: number, username: string) => {
    if (!confirm(`Are you sure you want to delete user "${username}"?`)) return;
    setUserError("");
    try {
      await deleteUser(id);
      fetchUsers();
    } catch (e: any) {
      setUserError(e.message || "Failed to delete user");
    }
  };

  const handleCreateListItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setListError("");
    try {
      // Pass ID: 0 to satisfy Pydantic schema
      const payload = { ...listForm, ID: 0, id: 0, nimi: listForm.NIMI }; 
      await createDropdownItem(selectedList, payload);
      setListModalOpen(false);
      setListForm({ NIMI: "" });
      fetchList(selectedList);
    } catch (e: any) {
      setListError(e.message || "Failed to create list item");
    }
  };

  if (isAdmin === null) {
    return <div className="p-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-gray-400" /></div>;
  }

  if (isAdmin === false) {
    return (
      <div className="p-8 flex flex-col items-center justify-center text-center mt-20">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
        <p className="text-gray-500">You do not have the required permissions to view this page.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Administration</h1>
          <p className="text-sm text-gray-500 mt-1">Manage users and system dropdown lists</p>
        </div>
      </div>

      <div className="flex gap-4 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("users")}
          className={`pb-4 px-2 text-sm font-medium border-b-2 flex items-center gap-2 ${
            activeTab === "users" ? "border-green-600 text-green-700" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          }`}
        >
          <User className="w-4 h-4" /> Users
        </button>
        <button
          onClick={() => setActiveTab("dropdowns")}
          className={`pb-4 px-2 text-sm font-medium border-b-2 flex items-center gap-2 ${
            activeTab === "dropdowns" ? "border-green-600 text-green-700" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          }`}
        >
          <ListIcon className="w-4 h-4" /> Dropdown Lists
        </button>
      </div>

      {activeTab === "users" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">System Users</h2>
            <button className="btn-primary" onClick={() => setUserModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" /> {t("common.add")} User
            </button>
          </div>
          {userError && <ErrorMessage message={userError} />}
          {loadingUsers ? (
            <div className="py-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-gray-400" /></div>
          ) : (
            <div className="card">
              <div className="table-scroll">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Username</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map(u => (
                    <tr key={u.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{u.username}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                          u.role_name === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'
                        }`}>
                          {u.role_name}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button 
                          onClick={() => handleDeleteUser(u.id, u.username)}
                          className="text-red-600 hover:text-red-900 focus:outline-none"
                          title="Delete user"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "dropdowns" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <label className="text-sm font-medium text-gray-700 whitespace-nowrap">Select List:</label>
              <select
                className="w-full sm:w-64 rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm"
                value={selectedList}
                onChange={e => setSelectedList(e.target.value)}
              >
                {dropdownLists.map(list => (
                  <option key={list} value={list}>{list.replace('lista_', '').replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>
            <button className="btn-primary w-full sm:w-auto" onClick={() => setListModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" /> {t("common.add")} Entry
            </button>
          </div>
          {listError && <ErrorMessage message={listError} />}
          
          {loadingList ? (
            <div className="py-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-gray-400" /></div>
          ) : (
            <div className="card">
              <div className="table-scroll">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name (Nimi)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code (Koodi)</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {listItems.length === 0 ? (
                    <tr><td colSpan={3} className="px-6 py-4 text-center text-gray-500">No entries found.</td></tr>
                  ) : (
                    listItems.map(item => (
                      <tr key={item.ID || item.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.ID || item.id}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.NIMI || item.nimi}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.KOODI || item.koodi || "-"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
              </div>
            </div>
          )}
        </div>
      )}

      {userModalOpen && (
        <Modal onClose={() => setUserModalOpen(false)} title="Add New User">
          <form onSubmit={handleCreateUser} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Username</label>
              <input
                type="text"
                required
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm"
                value={userForm.username}
                onChange={e => setUserForm({...userForm, username: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Password</label>
              <input
                type="password"
                required
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm"
                value={userForm.password}
                onChange={e => setUserForm({...userForm, password: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Role</label>
              <select
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm"
                value={userForm.role_name}
                onChange={e => setUserForm({...userForm, role_name: e.target.value})}
              >
                <option value="admin">Admin</option>
                <option value="staff">Staff</option>
                <option value="user">Guest (User)</option>
              </select>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button type="submit" className="btn-primary">Create User</button>
            </div>
          </form>
        </Modal>
      )}

      {listModalOpen && (
        <Modal onClose={() => setListModalOpen(false)} title={`Add Entry to ${selectedList.replace('lista_', '').replace(/_/g, ' ')}`}>
          <form onSubmit={handleCreateListItem} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Name (NIMI / nimi)</label>
              <input
                type="text"
                required
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm"
                value={listForm.NIMI}
                onChange={e => setListForm({...listForm, NIMI: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Code (Optional, KOODI)</label>
              <input
                type="text"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm"
                value={listForm.KOODI || ""}
                onChange={e => setListForm({...listForm, KOODI: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Number (Optional, NUMERO)</label>
              <input
                type="text"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm"
                value={listForm.NUMERO || ""}
                onChange={e => setListForm({...listForm, NUMERO: e.target.value})}
              />
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button type="submit" className="btn-primary">Add Entry</button>
            </div>
          </form>
        </Modal>
      )}

    </div>
  );
}
