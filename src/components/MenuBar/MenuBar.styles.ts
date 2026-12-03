import { Button, AppBar } from '@mui/material'
import styled from 'styled-components'

export const MenuBar = styled(AppBar)`
    flex-shrink: 0;
`

export const Date = styled(Button)`
    position: absolute !important;
    right: 50%;
    transform: translateX(50%);
    color: #fff !important;
    z-index: 10 !important;

    @media (max-width: 767px) {
        display: none !important;
    }
`

export const ContactButton = styled(Button)`
    margin-left: auto !important;
    border-color: rgba(255, 255, 255, 0.6) !important;
    white-space: nowrap;

    @media (max-width: 767px) {
        min-width: 0 !important;
        padding: 4px 8px !important;
        .MuiButton-startIcon {
            margin: 0;
        }
        .label {
            display: none;
        }
    }
`
