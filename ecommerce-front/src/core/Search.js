import React, { useState } from "react";
import { list } from "./apiCore";
import Card from "./Card";

const Search = () => {
    const [data, setData] = useState({
        search: "",
        results: [],
        searched: false
    });

    const { search, results, searched } = data;

    const searchData = () => {
        if (search) {
            list({ search: search || undefined }).then(
                response => {
                    if (response.error) {
                        console.log(response.error);
                    } else {
                        setData({ ...data, results: response, searched: true });
                    }
                }
            );
        }
    };

    const searchSubmit = e => {
        e.preventDefault();
        searchData();
    };

    const handleChange = name => event => {
        setData({ ...data, [name]: event.target.value, searched: false });
    };

    const searchMessage = (searched, results) => {
        if (searched && results.length > 0) {
            return `Encontramos ${results.length} productos`;
        }
        if (searched && results.length < 1) {
            return `No encontramos productos`;
        }
    };

    const searchedProducts = (results = []) => {
        return (
            <div>
                <h2 className="mt-4 mb-4">
                    {searchMessage(searched, results)}
                </h2>

                <div className="row">
                    {results.map((product, i) => (
                        <div className="col-12 col-sm-6 col-lg-4 mb-3" key={i}>
                            <Card product={product} />
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const searchForm = () => (
        <form onSubmit={searchSubmit} className="search-form">
            <div className="input-group input-group-lg">
                <input
                    type="search"
                    className="form-control"
                    onChange={handleChange("search")}
                    placeholder="Buscar por nombre"
                />
                <div className="input-group-append">
                    <button className="input-group-text">Buscar</button>
                </div>
            </div>
        </form>
    );

    return (
        <div className="row">
            <div className="container mb-3">{searchForm()}</div>
            <div className="container-fluid mb-3">
                {searchedProducts(results)}
            </div>
        </div>
    );
};

export default Search;

